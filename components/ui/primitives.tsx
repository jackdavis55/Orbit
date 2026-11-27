"use client";
import * as Dialog from "@radix-ui/react-dialog";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Sheet({trigger,title,children,modal=false}:{trigger:ReactNode;title:string;children:ReactNode;modal?:boolean}) {
  return <Dialog.Root><Dialog.Trigger asChild>{trigger}</Dialog.Trigger><Dialog.Portal>
    <Dialog.Overlay className="overlay"/><Dialog.Content className={modal?"dialog":"sheet"} aria-describedby={undefined}>
      <div className="panel-head"><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close"><X size={19}/></Dialog.Close></div>
      {children}
    </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function Tabs({items}:{items:[string,ReactNode][]}) {
  return <TabsPrimitive.Root defaultValue={items[0][0]}><TabsPrimitive.List className="tabs" aria-label="Record details">
    {items.map(([label])=><TabsPrimitive.Trigger value={label} key={label}>{label}</TabsPrimitive.Trigger>)}
  </TabsPrimitive.List>{items.map(([label,content])=><TabsPrimitive.Content key={label} value={label} className="tab-content">{content}</TabsPrimitive.Content>)}</TabsPrimitive.Root>;
}
