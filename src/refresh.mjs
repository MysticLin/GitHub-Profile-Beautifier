// Local refresh only. Uses an existing gh login, never writes to GitHub.
import {execFileSync} from 'node:child_process'
import {writeFileSync,readFileSync,existsSync,unlinkSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const user='MysticLin'
const day=86400000
const iso=t=>new Date(t).toISOString().slice(0,10)
const to=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
const end=Date.parse(to)
const start=end-(16*7+new Date(end).getUTCDay())*day
const counts={}
const publicDays=[]
const query=`query($login:String!, $from:DateTime!, $to:DateTime!) {
  user(login:$login) {
    contributionsCollection(from:$from, to:$to) {
      totalCommitContributions
      commitContributionsByRepository(maxRepositories:100) {
        repository { isPrivate nameWithOwner }
        contributions(first:100) {
          pageInfo { hasNextPage }
          nodes { occurredAt commitCount }
        }
      }
    }
  }
}`
function get(a,b){
  const args=['api','graphql','-f','query='+query,'-f','login='+user,
    '-f','from='+iso(a)+'T00:00:00Z','-f','to='+iso(b)+'T23:59:59Z']
  const payload=JSON.parse(execFileSync('gh',args,{encoding:'utf8',windowsHide:true}))
  if(payload.errors)throw Error(payload.errors.map(e=>e.message).join(', '))
  const group=payload.data.user.contributionsCollection
  const all=group.commitContributionsByRepository
  if(all.some(r=>r.contributions.pageInfo.hasNextPage)||all.length===100){
    if(a===b)throw Error('GitHub response incomplete, keeping previous data.')
    const mid=a+Math.floor((b-a)/day/2)*day
    get(a,mid);get(mid+day,b);return
  }
  let fetched=0
  for(const {repository,contributions} of all){
    for(const {occurredAt,commitCount} of contributions.nodes){
      fetched+=commitCount
      if(repository.isPrivate)continue
      const stamp=occurredAt.slice(0,10)
      if(stamp<iso(a)||stamp>iso(b))continue
      counts[stamp]=(counts[stamp]||0)+commitCount
      publicDays.push({date:stamp,repo:repository.nameWithOwner})
    }
  }
  assert.equal(fetched,group.totalCommitContributions,'Incomplete response, keeping previous data')
}
get(start,end)
// Only look up the exact commit for public repositories active on the latest day.
function latestCommit(){
  const date=Object.keys(counts).sort().at(-1)
  if(!date)return null
  const repos=new Set(publicDays.filter(row=>row.date===date).map(row=>row.repo))
  const matches=[]
  for(const repo of repos){
    assert(/^[\w.-]+\/[\w.-]+$/.test(repo))
    const result=JSON.parse(execFileSync('gh',['api','repos/'+repo+'/commits?author='+user+'&per_page=100','--jq',
      '[.[]|{sha:.sha,time:.commit.author.date}]'],{encoding:'utf8',windowsHide:true}))
    for(const {sha,time} of result){
      if(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date(time))===date){
        matches.push({repo,date,sha,time})
      }
    }
  }
  return matches.sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0]??
    (repos.size===1?{repo:[...repos][0],date}:null)
}
const snapshot={user,from:iso(start),to,counts:Object.fromEntries(Object.entries(counts).sort())}
snapshot.latest=latestCommit()
const previous=existsSync('commits.json')?readFileSync('commits.json','utf8'):null
try{
  writeFileSync('commits.json',JSON.stringify(snapshot,null,2)+'\n')
  await import('./build.mjs')
}catch(e){
  if(previous!==null)writeFileSync('commits.json',previous)
  else if(existsSync('commits.json'))unlinkSync('commits.json')
  throw e
}
console.log(iso(start),to,Object.keys(counts).length,'days',Object.values(counts).reduce((a,b)=>a+b,0),'commits')
