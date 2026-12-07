import React from 'react';
import { Info } from 'lucide-react';
export const fmt=(n:number|null|undefined,digits=1)=>n==null||!Number.isFinite(n)?'—':n.toFixed(digits);
export const when=(value:string)=>new Date(value).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
export const dateLabel=(value:string)=>new Date(value).toLocaleDateString([],{month:'short',day:'numeric'});
export function PageTitle({eyebrow,title,subtitle,action}:{eyebrow:string;title:string;subtitle:string;action?:React.ReactNode}){return <div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>}
export function Metric({label,value,unit,icon}:{label:string;value:string;unit?:string;icon?:React.ReactNode}){return <div className="metric-card"><div className="metric-label">{label}{icon&&<span>{icon}</span>}</div><div className="metric-value">{value}<small>{unit}</small></div></div>}
export function ChartCard({title,subtitle,children,className=''}:{title:string;subtitle:string;children:React.ReactNode;className?:string}){return <section className={`card chart-card ${className}`}><div className="card-head"><div><h3>{title}</h3><p>{subtitle}</p></div><span className="chart-period">RECENT</span></div>{children}</section>}
export function EmptyChart(){return <div className="chart-empty"><div className="empty-graphic"><Info size={21}/></div><b>No measurements yet</b><span>Run a test to start building your performance history.</span></div>}
