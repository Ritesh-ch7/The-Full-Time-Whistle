import MatchdayCard from "@/components/scenes/MatchdayCard";
import TheTunnel from "@/components/scenes/TheTunnel";
import SquadSheet from "@/components/scenes/SquadSheet";
import WalkingToGround from "@/components/scenes/WalkingToGround";
import ProfessionalExperience from "@/components/scenes/ProfessionalExperience";
import Kickoff from "@/components/scenes/Kickoff";
import HalfTime from "@/components/scenes/HalfTime";
import PressBox from "@/components/scenes/PressBox";
import FinalWhistle from "@/components/scenes/FinalWhistle";

export default function Home() {
  return (
    <main id="main">
      {/* Football: a night match, from the stands to the pitch */}
      <MatchdayCard />
      <TheTunnel />
      <SquadSheet />
      {/* The walk out ends with the feed tearing over to Formula 1 */}
      <WalkingToGround />

      {/* Formula 1: the work, then the projects as one lap */}
      <ProfessionalExperience />
      <Kickoff />
      <HalfTime />

      {/* The morning after */}
      <PressBox />
      <FinalWhistle />
    </main>
  );
}
