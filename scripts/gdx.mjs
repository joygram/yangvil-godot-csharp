// GDX is distributed with the editor. Only the portable JS and GDScript are used here.
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {mkdirSync, mkdtempSync, existsSync, readFileSync, writeFileSync, copyFileSync, unlinkSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";

const base = fileURLToPath(new URL("../", import.meta.url));
const game = join(base,"game");
const cache = join(game,".godot","gdx-1.3.0");
const cli = join(cache,"gdx","gdx.mjs");
const release = "https://github.com/joygram/godot-enhanced/releases/download/editor-4.8.0-1.3.0/godot-4.8.0-1.3.0-enhanced.windows.editor.x86_64.zip";
const digest = "d734f4f6d4e55ed51dd7f205a2179b036d4ad8d39c71857547201ef41b453aa9";
const json = file => JSON.parse(readFileSync(file,"utf8"));
function run(command,args,cwd=game) {
  const result = spawnSync(command,args,{cwd,encoding:"utf8",windowsHide:true,timeout:360000,maxBuffer:32*1024*1024});
  if (result.error) throw result.error;
  if (result.status || /^(SCRIPT ERROR|ERROR):/m.test(result.stdout+"\n"+result.stderr))
    throw Error(result.stdout.slice(-1600)+"\n"+result.stderr.slice(0,2000));
  return result.stdout;
}
mkdirSync(cache,{recursive:true});
if (!existsSync(cli)) {
  const archive = join(cache,"editor.zip");
  if (!existsSync(archive)) {
    const response = await fetch(release);
    if (!response.ok) throw Error("Editor download failed "+response.status);
    writeFileSync(archive,new Uint8Array(await response.arrayBuffer()));
  }
  if (createHash("sha256").update(readFileSync(archive)).digest("hex") !== digest) {
    unlinkSync(archive);
    throw Error("Wrong editor archive digest");
  }
  if (process.platform === "win32") run("tar",["-xf",archive,"-C",cache,"gdx"]);
  else run("unzip",["-oq",archive,"gdx/*","-d",cache]);
  unlinkSync(archive);
}
const args = process.argv.slice(2);
if (args[0] !== "verify") {
  process.stdout.write(run(process.execPath,[cli,...args]));
} else {
  const config = json(join(game,"gdx.design.json"));
  const inventory = JSON.parse(run(process.execPath,[cli,"ui","inventory"]));
  const expected = Object.keys(config.screens);
  const linked = new Set(inventory.scenes.flatMap(s=>s.examples));
  for (const scene of inventory.scenes)
    if (!scene.examples.length || scene.examples.some(id=>!expected.includes(id))) throw Error("Check examples "+scene.path);
  for (const id of expected) if (!linked.has(id)) throw Error("No scene example "+id);
  const out = mkdtempSync(join(cache,"review-"));
  console.log("GDX review",out);
  copyFileSync(join(base,"scripts/gdx_review.gd"),join(cache,"review.gd"));
  const cmd = [join(base,"scripts/godot.mjs"),"--path",game,"--position","-4000,-4000","--audio-driver","Dummy","--resolution",config.preview.size,
    "--script","res://.godot/gdx-1.3.0/review.gd","--","--gdx-review","--shots",out];
  run(process.execPath,cmd,base);
  const {auditLayout} = await import(pathToFileURL(join(cache,"gdx/lib/audit.mjs")));
  const {summarize, partsFrom} = await import(pathToFileURL(join(cache,"gdx/lib/components.mjs")));
  const report = {}, samples = [];
  for (const id of expected) {
    const layout = json(join(out,id+".json"));
    if (!existsSync(join(out,id+".png")) || !layout.items.length) throw Error("Empty preview "+id);
    samples.push({screen:id,layout});
    const requiredImages = config.preview.images?.[id] ?? [];
    const {issues,buttons,measured,viewport} = auditLayout(layout,{requiredImages});
    report[id] = {measured,buttons,viewport,issues};
    console.log(id,measured,"controls",buttons,"buttons",issues.length,"findings");
  }
  const measured = summarize(samples);
  const components = join(out,"components.json");
  writeFileSync(components,JSON.stringify(measured,null,2));
  writeFileSync(join(out,"buttons.txt"),partsFrom(components,"Button"));
  console.log("GDX component groups",measured.components.length);
  writeFileSync(join(out,"report.json"),JSON.stringify({inventory,report},null,2));
  if (args.includes("--lesson")) {
    const baseline = json(join(out,"village.json"));
    const sample = structuredClone(baseline);
    const shop = sample.items.find(item=>item.id === config.preview.menus.village_shop);
    if (!shop?.button) throw Error("Shop button missing");
    const height = shop.rect[3];
    shop.rect[3] = sample.touchMin - 1;
    const failure = auditLayout(sample).issues.find(i=>i.path === shop.path && i.kind === "touch");
    if (!failure) throw Error("GDX missed the short touch target");
    shop.rect[3] = height;
    if (auditLayout(sample).issues.some(i=>i.path === shop.path && i.kind === "touch"))
      throw Error("Actual shop button still fails");
    console.log("Lesson",shop.id,"measured",height,"simulated",failure.actual[1],"minimum",failure.expected,"restored",shop.rect[3]);
    writeFileSync(join(out,"lesson.json"),JSON.stringify({id:shop.id,height,failure},null,2));
  }
  if (Object.values(report).some(r=>r.issues.length)) process.exitCode=1;
}
