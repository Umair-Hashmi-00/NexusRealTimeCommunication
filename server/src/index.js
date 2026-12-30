import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { db, loadStore, saveStore } from './store.js';

const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-change-me';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const app = express(); const server = http.createServer(app);
const io = new Server(server,{cors:{origin:CLIENT_ORIGIN,methods:['GET','POST']},maxHttpBufferSize:30e6});
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin:CLIENT_ORIGIN})); app.use(express.json({limit:'2mb'}));
app.use('/api',rateLimit({windowMs:15*60*1000,limit:250,standardHeaders:true,legacyHeaders:false}));
const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:Number(process.env.MAX_FILE_MB||25)*1024*1024}});
const tokenFor = u => jwt.sign({id:u.id,email:u.email,name:u.name},JWT_SECRET,{expiresIn:'7d'});
function auth(req,res,next){ try { const token=(req.headers.authorization||'').replace(/^Bearer\s+/,''); req.user=jwt.verify(token,JWT_SECRET); next(); } catch { res.status(401).json({message:'Your session is invalid or has expired.'}); } }
app.get('/api/health',(_,res)=>res.json({status:'ok',service:'NEXUS API',time:new Date().toISOString()}));
app.post('/api/auth/register',async(req,res)=>{
  const {name,email,password}=req.body||{};
  if(!name||name.trim().length<2||!/^\S+@\S+\.\S+$/.test(email||'')||!password||password.length<8) return res.status(400).json({message:'Enter a name, valid email, and password with at least 8 characters.'});
  if(db().users.some(u=>u.email===email.toLowerCase())) return res.status(409).json({message:'An account with this email already exists.'});
  const user={id:uuid(),name:name.trim().slice(0,60),email:email.toLowerCase(),password:await bcrypt.hash(password,12),createdAt:new Date().toISOString()};
  db().users.push(user); await saveStore(); res.status(201).json({token:tokenFor(user),user:{id:user.id,name:user.name,email:user.email}});
});
app.post('/api/auth/login',async(req,res)=>{
  const {email,password}=req.body||{}; const user=db().users.find(u=>u.email===String(email||'').toLowerCase());
  if(!user||!await bcrypt.compare(password||'',user.password)) return res.status(401).json({message:'Email or password is incorrect.'});
  res.json({token:tokenFor(user),user:{id:user.id,name:user.name,email:user.email}});
});
app.get('/api/auth/me',auth,(req,res)=>res.json({user:{id:req.user.id,name:req.user.name,email:req.user.email}}));
app.post('/api/files/:roomId',auth,upload.single('file'),async(req,res)=>{
  if(!req.file) return res.status(400).json({message:'Choose a file first.'});
  const id=uuid(); const safeName=path.basename(req.file.originalname).replace(/[\\/\0]/g,'_').slice(0,180);
  await fs.mkdir('uploads',{recursive:true}); await fs.writeFile(path.resolve('uploads',`${id}.bin`),req.file.buffer);
  const record={id,roomId:req.params.roomId,name:safeName,size:req.file.size,mime:req.file.mimetype,owner:req.user.name,createdAt:new Date().toISOString()};
  db().files.push(record); await saveStore(); res.status(201).json(record);
});
app.get('/api/files/:id/download',auth,async(req,res)=>{
  const f=db().files.find(x=>x.id===req.params.id); if(!f) return res.status(404).json({message:'File not found.'});
  try { const data=await fs.readFile(path.resolve('uploads',`${f.id}.bin`)); res.setHeader('Content-Type','application/octet-stream'); res.setHeader('Content-Disposition',`attachment; filename="${encodeURIComponent(f.name)}.nexus"`); res.send(data); }
  catch { res.status(404).json({message:'File data is unavailable.'}); }
});
app.get('/api/files/:roomId',auth,(req,res)=>res.json(db().files.filter(f=>f.roomId===req.params.roomId).slice(-50).reverse()));

const rooms=new Map();
io.use((socket,next)=>{try{socket.user=jwt.verify(socket.handshake.auth?.token,JWT_SECRET);next();}catch{next(new Error('Unauthorized'));}});
io.on('connection',socket=>{
  socket.on('join-room',({roomId})=>{
    if(typeof roomId!=='string'||roomId.length>80) return;
    const existing=[...(rooms.get(roomId)||[])].filter(id=>io.sockets.sockets.has(id));
    socket.join(roomId); if(!rooms.has(roomId)) rooms.set(roomId,new Set()); rooms.get(roomId).add(socket.id);
    socket.data.roomId=roomId;
    socket.emit('room-users',existing.map(id=>({socketId:id,user:io.sockets.sockets.get(id)?.user})));
    socket.to(roomId).emit('user-joined',{socketId:socket.id,user:socket.user});
    io.to(roomId).emit('participant-count',rooms.get(roomId).size);
  });
  socket.on('signal',({to,signal})=>{if(typeof to==='string'&&signal) io.to(to).emit('signal',{from:socket.id,signal,user:socket.user});});
  socket.on('chat-message',({roomId,message})=>{if(socket.data.roomId!==roomId||typeof message!=='string')return; const clean=message.trim().slice(0,2000); if(clean) io.to(roomId).emit('chat-message',{id:uuid(),message:clean,user:socket.user.name,at:new Date().toISOString()});});
  socket.on('whiteboard-draw',({roomId,stroke})=>{if(socket.data.roomId===roomId&&stroke) socket.to(roomId).emit('whiteboard-draw',stroke);});
  socket.on('whiteboard-clear',({roomId})=>{if(socket.data.roomId===roomId) socket.to(roomId).emit('whiteboard-clear');});
  socket.on('file-shared',({roomId,file})=>{if(socket.data.roomId===roomId&&file) socket.to(roomId).emit('file-shared',file);});
  socket.on('disconnect',()=>{const roomId=socket.data.roomId;if(!roomId)return;const set=rooms.get(roomId);set?.delete(socket.id);socket.to(roomId).emit('user-left',{socketId:socket.id});if(set?.size){io.to(roomId).emit('participant-count',set.size);}else rooms.delete(roomId);});
});
await loadStore(); server.listen(PORT,()=>console.log(`NEXUS API listening on http://localhost:${PORT}`));
