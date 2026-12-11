import { cp, mkdir, mkdtemp, rename, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";

// Assemble only the public routes. The regular Next.js app retains its backend.
const root = process.cwd();
await mkdir(".pages-build", {recursive:true});
const stage = await mkdtemp(resolve(".pages-build/site-"));
const copy = (from,to=from) => cp(resolve(from),join(stage,to),{recursive:true});
const write = (file,text) => writeFile(join(stage,file),text);
await mkdir(join(stage,"app/projects/[slug]"),{recursive:true});
await mkdir(join(stage,"lib"));
for(const file of ["package.json","tsconfig.json","postcss.config.mjs","public","app/page.tsx","app/projects.tsx","app/ui.tsx","app/github.tsx","app/reveal.tsx","app/style.css","app/icon.svg","app/opengraph-image.tsx","lib/model.ts","lib/seed.ts","lib/tech-icons.ts","lib/site-path.ts"]) await copy(file);
await copy("scripts/pages-contact.tsx","app/contact.tsx");
await copy("app/layout.tsx","app/shell.tsx");
await write("app/layout.tsx",'export {default,generateMetadata} from "./shell";');
await copy("app/projects/[slug]/page.tsx","app/projects/[slug]/case.tsx");
await write("app/projects/[slug]/page.tsx",`import {seed} from "@/lib/seed";
export {default,generateMetadata} from "./case";
export function generateStaticParams(){return seed.projects.map(({slug})=>({slug}))}`);
await write("lib/server.ts",'import {seed} from "./seed"; export async function content(){return seed}');
await write("next.config.mjs",'export default {output:"export",basePath:"/Portfolio",trailingSlash:true,devIndicators:false};');
// Tailwind resolves utilities from the staged components, including public routes.
const result=spawnSync(process.execPath,[resolve("node_modules/next/dist/bin/next"),"build","--webpack"],{
  cwd:stage,stdio:"inherit",
  env:{...process.env,NEXT_PUBLIC_SITE_BASE_PATH:"/Portfolio",SITE_URL:"https://gabiy12.github.io/Portfolio/",NEXT_TELEMETRY_DISABLED:"1"}
});
if(result.status!==0)process.exit(result.status??1);
await write("out/.nojekyll","");
const target=join(stage,"published");
await rename(join(stage,"out"),target);
console.log("GitHub Pages output:",target);
