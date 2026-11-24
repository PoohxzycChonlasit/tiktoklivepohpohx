import { createSnapshotApplier } from "../../../public/src/snapshot-apply.mjs";

// Port 4184 strips every query key except `after`. It does not register an overlay.
const PROXY = "http://127.0.0.1:4184/loopback/v1/snapshot";

function delay(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function focusOf(projection) {
  const list = Array.isArray(projection.characters) ? projection.characters : [];
  const actorId = projection.current && Array.isArray(projection.current.actors)
    ? projection.current.actors[0]
    : null;
  const found = actorId == null
    ? list[0]
    : list.find((item) => item.id === actorId) || list[0];
  if (!found) return null;
  return {
    id: found.id,
    alias: found.alias || "",
    color: typeof found.color === "string" ? found.color : "",
  };
}

export function captionFor(view, routine) {
  const demo = routine === "walk"
    ? "Walk demonstration on a fixed floor path. Not world navigation."
    : "Routine demonstration. The World Director remains the only game state.";
  if (!view.projection) {
    return {
      line: "World Director: " + view.status,
      sub: "",
      demo,
    };
  }
  const projection = view.projection;
  const who = view.focus && view.focus.alias ? " · " + view.focus.alias : "";
  const count = Array.isArray(projection.characters) ? projection.characters.length : 0;
  return {
    line: (projection.worldMode || projection.state || "") + " · " + (projection.clock || "") + who + " · roster " + count,
    sub: projection.subtitle || projection.focusLabel || "",
    demo,
  };
}

export function createSnapshotView(onChange) {
  const applier = createSnapshotApplier();
  let after = 0;
  let stopped = false;
  const view = {
    status: "connecting",
    projection: null,
    revision: 0,
    sessionId: null,
    focus: null,
    audioRoute: null,
    error: "",
  };

  async function loop() {
    while (!stopped) {
      try {
        const response = await fetch(PROXY + "?after=" + after, { cache: "no-store" });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const body = await response.json();
        if (body.envelope) {
          const result = applier.apply(body.envelope);
          if (result.applied && result.projection) {
            view.projection = result.projection;
            view.revision = result.revision;
            view.sessionId = result.sessionId;
            view.audioRoute = body.envelope.audioRoute || null;
            view.focus = focusOf(result.projection);
            view.status = "live";
            view.error = "";
            after = result.revision;
            onChange(view);
          }
        } else if (view.status !== "waiting") {
          view.status = "waiting";
          onChange(view);
        }
      } catch (error) {
        view.status = "offline";
        view.error = String(error && error.message ? error.message : error);
        onChange(view);
        await delay(1500);
      }
    }
  }

  loop();
  return {
    view,
    stop() {
      stopped = true;
    },
  };
}
