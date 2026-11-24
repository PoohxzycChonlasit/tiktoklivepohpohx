import { clubData } from "../global/club-data.js";
import { addMesh, isoGroup, sharedGeo } from "../global/frame.js";

export function addPlants(club, kit) {
  clubData.plants.forEach(([u, v], index) => {
    const plant = isoGroup(club, "palm", u, v, 0);
    const pot = index % 2 === 0 ? kit.gold : kit.plumDeep;
    addMesh(plant, sharedGeo("box", [0.55, 0.28, 0.55]), pot, 0, 0.14, 0);
    addMesh(plant, sharedGeo("box", [0.62, 0.05, 0.62]), kit.stage, 0, 0.3, 0);
    addMesh(plant, sharedGeo("cyl", [0.06, 0.08, 0.85, 6]), kit.plumDeep, 0, 0.72, 0);
    for (let frond = 0; frond < 6; frond += 1) {
      const leaf = addMesh(plant, sharedGeo("box", [0.08, 0.42, 0.16]), kit.leaf, 0, 1.2, 0);
      leaf.rotation.y = frond * (Math.PI / 3);
      leaf.rotation.z = 0.7;
    }
  });
}
