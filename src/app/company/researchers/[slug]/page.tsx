import { ResearchProfile, profileTitle } from "@/components/researchers/Researchers";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){return profileTitle((await params).slug)}
export default async function ProfilePage({params}:Props){return <ResearchProfile slug={(await params).slug}/>}
