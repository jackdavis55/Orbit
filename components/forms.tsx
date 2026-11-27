"use client";
import { useActionState, useId, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { mutate } from "@/lib/mutations";

export function Change({op,id,version,children,button="Save changes",reason=true}:{op:string;id?:string;version?:number;children?:ReactNode;button?:string;reason?:boolean}) {
  const [message,action,pending]=useActionState(mutate,"");
  const {register}=useForm<{reason:string}>();
  return <form action={action} className="change"><input type="hidden" name="op" value={op}/>{id&&<input type="hidden" name="id" value={id}/>}
    {version!==undefined&&<input type="hidden" name="version" value={version}/>}
    {children}{reason&&<label>Reason<input required maxLength={10000} {...register("reason",{required:true})}/></label>}
    <div><button className="button primary" disabled={pending}>{pending?"Saving…":button}</button></div>
    {message&&<p className={message==="Saved."?"success":"error"} role="status">{message}</p>}
  </form>;
}
export function Field({name,label=name,value,type="text",optional=false,options}:{name:string;label?:string;value?:string|number|null;type?:string;optional?:boolean;options?:[string,string][]}) {
  const id=useId();
  return <div className="field"><label htmlFor={id}>{label}</label>{options?<select id={id} name={name} defaultValue={value??""} required={!optional}><option value="">{optional?"None":"Select…"}</option>{options.map(([key,title])=><option key={key} value={key}>{title}</option>)}</select>:type==="textarea"?<textarea id={id} name={name} defaultValue={value??""} required={!optional} rows={3}/>:<input id={id} name={name} type={type} defaultValue={value??""} required={!optional}/>}</div>;
}
