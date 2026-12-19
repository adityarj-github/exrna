import { PageHero } from "@/components/PageHero";
import { ResearchPeople } from "@/components/researchers/Researchers";
export const metadata={title:"Researchers | exRNA Therapeutics"};
export default function Directory(){
  return <main>
    <PageHero backgroundImage="/publications-hero.webp" heading="Our researchers" description="Explore researcher profiles and research publications."
      breadcrumbs={[{label:"Home",href:"/"},{label:"Company",href:"/company"},{label:"Researchers"}]}/>
    <ResearchPeople all/>
  </main>
}
