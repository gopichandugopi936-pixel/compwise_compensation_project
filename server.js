const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const STORE = path.join(__dirname, 'data.json');
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const initial = {
  budget: 50000,
  employees: [
    { id: 1, name: 'Avery Morgan', role: 'Software Engineer', level: 'L2', department: 'Engineering', location: 'Bengaluru', group: 'Group A', salary: 92000 },
    { id: 2, name: 'Jordan Lee', role: 'Software Engineer', level: 'L2', department: 'Engineering', location: 'Bengaluru', group: 'Group B', salary: 88000 },
    { id: 3, name: 'Taylor Singh', role: 'Product Designer', level: 'L2', department: 'Design', location: 'Mumbai', group: 'Group A', salary: 81000 },
    { id: 4, name: 'Casey Patel', role: 'Product Designer', level: 'L2', department: 'Design', location: 'Mumbai', group: 'Group B', salary: 79000 },
    { id: 5, name: 'Riley Chen', role: 'Engineering Manager', level: 'L4', department: 'Engineering', location: 'Bengaluru', group: 'Group A', salary: 145000 },
    { id: 6, name: 'Sam Rivera', role: 'People Partner', level: 'L3', department: 'People', location: 'Delhi', group: 'Group B', salary: 105000 }
  ],
  bands: [
    { role: 'Software Engineer', level: 'L2', min: 75000, mid: 95000, max: 115000 },
    { role: 'Product Designer', level: 'L2', min: 70000, mid: 85000, max: 100000 },
    { role: 'Engineering Manager', level: 'L4', min: 125000, mid: 150000, max: 175000 },
    { role: 'People Partner', level: 'L3', min: 90000, mid: 110000, max: 130000 }
  ],
  proposals: [
    { id: 1, employeeId: 2, proposedSalary: 93000, reason: 'Annual performance review', status: 'Pending', createdAt: new Date().toISOString() },
    { id: 2, employeeId: 4, proposedSalary: 84000, reason: 'Market adjustment', status: 'Pending', createdAt: new Date().toISOString() }
  ]
};
function read() { if (!fs.existsSync(STORE)) fs.writeFileSync(STORE, JSON.stringify(initial, null, 2)); return JSON.parse(fs.readFileSync(STORE, 'utf8')); }
function write(db) { fs.writeFileSync(STORE, JSON.stringify(db, null, 2)); }
const money = n => Math.round(n);
app.get('/api/dashboard', (req, res) => {
  const db = read(), pending = db.proposals.filter(p => p.status === 'Pending');
  const proposedSpend = pending.reduce((s, p) => { const e = db.employees.find(x => x.id === p.employeeId); return s + (e ? Math.max(0, p.proposedSalary - e.salary) : 0); }, 0);
  res.json({ headcount: db.employees.length, avgSalary: money(db.employees.reduce((s,e)=>s+e.salary,0)/db.employees.length), proposedSpend, budget: db.budget, pendingCount: pending.length });
});
app.get('/api/employees', (req,res)=>res.json(read().employees));
app.get('/api/bands', (req,res)=>res.json(read().bands));
app.get('/api/proposals', (req,res)=>{ const db=read(); res.json(db.proposals.map(p=>({...p, employee:db.employees.find(e=>e.id===p.employeeId)}))); });
app.post('/api/proposals', (req,res)=>{
  const {employeeId, proposedSalary, reason}=req.body, db=read();
  const employee=db.employees.find(e=>e.id===Number(employeeId));
  if(!employee || !Number.isFinite(Number(proposedSalary)) || Number(proposedSalary)<=0 || !String(reason||'').trim()) return res.status(400).json({error:'Choose an employee, enter a valid salary, and provide a reason.'});
  const proposal={id:Date.now(), employeeId:employee.id, proposedSalary:Number(proposedSalary), reason:String(reason).trim(), status:'Pending', createdAt:new Date().toISOString()};
  db.proposals.unshift(proposal); write(db); res.status(201).json(proposal);
});
app.patch('/api/proposals/:id', (req,res)=>{
  const db=read(), p=db.proposals.find(x=>x.id===Number(req.params.id));
  if(!p) return res.status(404).json({error:'Proposal not found.'});
  if(!['Approved','Rejected'].includes(req.body.status)) return res.status(400).json({error:'Status must be Approved or Rejected.'});
  if(p.status!=='Pending') return res.status(409).json({error:'This proposal has already been reviewed.'});
  p.status=req.body.status;
  if(p.status==='Approved'){const e=db.employees.find(x=>x.id===p.employeeId); if(e)e.salary=p.proposedSalary;}
  write(db); res.json(p);
});
app.listen(PORT, ()=>console.log(`CompWise running at http://localhost:${PORT}`));
