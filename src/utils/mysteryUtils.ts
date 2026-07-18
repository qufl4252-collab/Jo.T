import { EpisodeDefinition, HotspotObject } from "../data/mysteryEpisodes";

export function getClueTypeFromBaseHotspot(ep: EpisodeDefinition, baseHot: HotspotObject): "core" | "supporting" | "fake" | "general" {
  if (!baseHot.clueIds || baseHot.clueIds.length === 0) {
    return "general";
  }
  for (const cid of baseHot.clueIds) {
    const foundClue = ep.clues.find(c => c.id === cid);
    if (foundClue) {
      if (foundClue.type === "core") return "core";
      if (foundClue.type === "supporting") return "supporting";
      if (foundClue.type === "fake") return "fake";
    }
  }
  return "general";
}

export function getMergedEpisodes(baseEpisodes: EpisodeDefinition[], configs: any): EpisodeDefinition[] {
  if (!configs) return baseEpisodes;
  return baseEpisodes.map(ep => {
    const epConfig = configs[ep.id];
    if (!epConfig) return ep;

    // Merge locations
    const mergedLocations = ep.locations.map(loc => {
      const locConfig = epConfig.locations?.find((l: any) => l.id === loc.id);
      if (!locConfig) return loc;
      return {
        ...loc,
        backgroundImage: locConfig.backgroundImage || ""
      };
    });

    // Merge hotspots
    const mergedHotspots = { ...ep.hotspots };
    if (epConfig.locations) {
      epConfig.locations.forEach((locConfig: any) => {
        // Find matching location name from base episode's locations
        const baseLoc = ep.locations.find(l => l.id === locConfig.id);
        if (!baseLoc) return;
        const locName = baseLoc.name;

        if (locConfig.objects) {
          const baseHotspots = ep.hotspots[locName] || [];
          mergedHotspots[locName] = locConfig.objects.map((obj: any) => {
            const baseHot = baseHotspots.find((h: any) => h.id === obj.id);
            return {
              id: obj.id,
              name: obj.name || baseHot?.name || "",
              x: obj.x,
              y: obj.y,
              clueIds: baseHot?.clueIds || obj.clueIds || [],
              extraDescription: obj.description || baseHot?.extraDescription || "",
              visible: obj.visible !== false,
              clueType: obj.clueType || (baseHot ? getClueTypeFromBaseHotspot(ep, baseHot) : "general"),
              width: obj.width,
              height: obj.height,
              icon: obj.icon,
              description: obj.description,
              linkedClueId: obj.linkedClueId
            };
          });
        }
      });
    }

    return {
      ...ep,
      locations: mergedLocations,
      hotspots: mergedHotspots
    };
  });
}
