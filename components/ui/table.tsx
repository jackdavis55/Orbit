"use client";
import { useMemo,type ReactNode } from "react";
import { flexRender,getCoreRowModel,useReactTable,type ColumnDef } from "@tanstack/react-table";

export function DataTable({headers,rows}:{headers:string[];rows:ReactNode[][]}) {
  const columns=useMemo<ColumnDef<ReactNode[]>[]>(()=>headers.map((header,index)=>({
    id:String(index),header,accessorFn:row=>row[index],cell:cell=>cell.getValue() as ReactNode,
  })),[headers]);
  // TanStack owns the row model and stable cell IDs.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table=useReactTable({data:rows,columns,getCoreRowModel:getCoreRowModel()});
  return <div className="table-wrap"><table>
    <thead>{table.getHeaderGroups().map(group=><tr key={group.id}>{group.headers.map(header=><th scope="col" key={header.id}>{flexRender(header.column.columnDef.header,header.getContext())}</th>)}</tr>)}</thead>
    <tbody>{table.getRowModel().rows.map(row=><tr key={row.id}>{row.getVisibleCells().map(cell=><td key={cell.id}>{flexRender(cell.column.columnDef.cell,cell.getContext())}</td>)}</tr>)}</tbody>
  </table></div>;
}
