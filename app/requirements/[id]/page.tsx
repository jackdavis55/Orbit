import { RequirementsCentre } from "@/components/requirements-centre";
import type { PageProps } from "@/lib/page-data";
export default async function Requirement({params,searchParams}:PageProps&{params:Promise<{id:string}>}){return <RequirementsCentre code={(await params).id} searchParams={searchParams}/>;}
