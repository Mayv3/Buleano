import { useApp } from "../shared";
import { TeamMembers } from "./TeamMembers";

export default function Team() {
  const { go } = useApp();
  return (
    <>
      <TeamMembers isSettings={false} />
      <button className="btn" onClick={() => go("commissions")}>
        Ver liquidaciones
      </button>
    </>
  );
}
