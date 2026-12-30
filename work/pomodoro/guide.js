'use strict';
const guide=(()=>{
 const keys=[
  ['T','任务清单','job'],['J','今日计划','plans'],['D','倒数日','dates'],['N','随手记','notes'],
  ['H','学习手账与年度热力图','notebook'],['K','记忆与互动','memory'],['A','成就与收藏','album'],
  ['B','雾港小铺','decor'],['V','特殊剧情','stories'],['F','切换沉浸模式','quiet'],['M','声音与提醒','audio']
 ];
 function shortcut(code){
  if(code==='KeyP')return run?'mini':'cycle';
  if(code==='Escape')return data.quiet?'quiet':'';
  if(code==='KeyT'&&run&&!run.rest)return '';
  return keys.find(([k])=>code==='Key'+k)?.[2]
 }
 const entry=(about=false)=>'<div class="gdEntry">'+btn('keys','<b aria-hidden="true">⌨</b>快捷键','gdLink')+btn('help',icon('book')+'功能手册','gdLink')+(about?btn('about',icon('lighthouse')+'关于作品','gdLink'):'')+'</div>';
 function shortcuts(){
  const group=(name,rows)=>'<section class="gdGroup"><h3>'+name+'</h3>'+rows.map(([key,label])=>'<div><span>'+label+'</span><kbd>'+key+'</kbd></div>').join('')+'</section>';
  return '<p class="gdNote">先关掉弹窗，退出输入框，再按书桌快捷键。按钮有焦点时，空格会触发该按钮。</p>'+
    group('计时与巡查',[['空格','开始、暂停或继续专注，休息时除外'],['空格','点名时回应巡查'],['P','未计时打开番茄节奏，计时中开关小窗'],['Esc','退出沉浸模式或收起缩放条']])+
    group('书桌功能',[...keys.map(([k,t])=>[k,t+(k==='T'?'（专注中不可切换）':'')])])+
    group('特殊剧情',[['空格 / Enter','显示整句或下一句'],['1 / 2','选择上方或下方回答'],['Esc','退出回看，或返回剧情目录']])+
    group('弹窗操作',[['Enter','在任务、计划、日期标题或昵称、时长输入框确认'],['Esc','关闭普通弹窗，或从全景返回小铺']])
 }
 function topics(){
  return [
   ['入门','第一次怎么开始专注？','书桌 → 任务清单 → 开始专注',[
    '点「任务清单」填写任务，选好后回到书桌。也可以不选任务直接计时。',
    '选 15、25、45 分钟或自定义时长。第一次可以选「免巡查」，再点「开始专注」。',
    '完成倒计时会记 1 个番茄。想先熟悉流程，可在手册底部体验 1 分钟，体验只记时长。'],'job','任务清单'],
   ['入门','正计时、长短休息与自动循环','设置 → 专注 → 番茄节奏',[
    '专注分钟填 0 开启正计时，只记录时长，满 1 分钟可正常结算。短休填 0 会关闭休息。',
    '设置每几轮长休一次。先开启自动休息，再开启自动专注。正计时、关闭休息时不自动循环。',
    '达到每日目标或切到后台时，需要手动确认下一轮。设备巡查每轮都要重新授权。'],'cycle','番茄节奏'],
   ['入门','巡查怎么选？爱心为什么减少？','书桌 → 巡查方式',[
    '随机点名时，在 10 秒内点击回应或按空格。每次漏答扣一颗心，第三次会提前结束。免巡查可以安静计时。',
    basicBuild?'轻量版摄像头只检测正脸。需要识别手机、闭眼或离席，请打开 AI 版 HTML。':'AI 摄像头会复查疑似手机、闭眼或离席。识别可能有误，只有漏答才扣心，照片默认不保存。',
    '屏幕巡查只比较画面变化。设备需另行授权，暂停或结束时断开。更换巡查方式请先结束本轮。'],'mode','巡查方式'],
   ['计划','每天或每周定时提醒','今日计划 → 添加计划 → 重复',[
    '选好日期，填标题和未来的开始时间。全天计划没有到点提醒。',
    '重复选「每天」或「每周指定日期」，勾选星期和「到点提醒」，保存计划。',
    '保持页面打开。浏览器支持时可在设置的「声音」里开启后台通知。锁屏或页面冻结可能延迟提醒。'],'plans','今日计划'],
   ['计划','怎样把计划和任务关联？','今日计划 → 添加计划',[
    '在计划里关联任务。点当天计划旁的播放按钮开始专注，独立计划也会建立同名任务。',
    '勾选计划只完成当天这项安排。结算页点完成任务会同时完成关联任务。点计划标题可编辑。'],'plans','今日计划'],
   ['计划','距离考试还有多少天？','更多 → 倒数日',[
    '填写事件名称和目标日期，点「添加日期」。已有日期时，先从列表新增。'],'dates','倒数日'],
   ['计划','随手记和导出 TXT','更多 → 随手记',[
    '随时记下临时想法，输入后看保存状态。需要单独留存时点「导出 TXT」。'],'notes','随手记'],
   ['陪伴','摸头、喂点心与好感度','书桌 → 搭档或桌上蛋糕',[
    '点搭档的头摸摸她，点衣服或桌上的蛋糕选点心。橡木蛋糕卷每份 3 枚灯塔币，可增加 5 点好感度。',
    '每天前 3 次摸头和前 3 份点心能加好感。正常完成的专注每累计 5 分钟加 1 点，零头保留。体验、提前结束和休息不计分。',
    '点对话框里的名字查看好感度和升级来信。'],'bond','好感度与来信'],
   ['陪伴','流萤的特别剧情怎么解锁？','更多 → 特殊剧情',[
    '三话分别在 0、10、35 好感度开放。点击画面推进，点「自动」连续阅读，「回看」可重读对话。',
    '每话有两条分支，读完返回目录可以重温另一条。进度自动保存，剧情期间计时与巡查继续。'],'stories','特殊剧情'],
   ['陪伴','留言、手势与搭档记忆','对话旁的小本子 → 记忆与互动',[
    '可以挥手、打气、比心，留一句话或继续上次的任务。记忆存在本地，可在记忆管理里暂停或清除。',
    '想给搭档改名，在设置的「搭档」里点「搭档昵称」。'],'memory','记忆与互动'],
   ['陪伴','佩戴徽章和收藏明信片','搭档名字 → 成就与收藏',[
    '专注、连续学习、分享点心和提升好感度都能解锁徽章。选中已解锁的徽章即可佩戴。',
    '收藏里有初见明信片，第 6 至 10 级各解锁一张。点卡片翻面读信，也可保存正面图片。'],'album','成就与收藏'],
   ['房间','赚灯塔币、购买和摆放装饰','更多 → 灯塔币或雾港小铺',[
    '点灯塔币可领每日补给。完成专注得 1 枚，每满 5 分钟另加 1 枚，满心通过巡查再加 1 枚。',
    '先试摆，确认购买才扣币。已摆放的装饰可以收起，买过的可免费再用。相框能挂收藏的明信片。'],'decor','雾港小铺'],
   ['房间','天气、灯光和房间缩放','设置 → 外观 → 窗外与灯光',[
    '选晴天、细雨或飘雪。自动时段跟随设备时间，5 点清晨、8 点白天、17 点黄昏、19 点夜晚。',
    '在设置的「外观」里点「房间缩放」调整大小。点书桌上的沉浸按钮可隐藏工具栏，计时和提醒照常运行。'],'scene','窗外与灯光'],
   ['房间','环境声音和提醒音量','设置 → 声音 → 声音与提醒',[
    '在声音与提醒里选择环境声、调整音量。需要关掉操作提示音时，在设置的「声音」里关闭「提示音效」。'],'audio','声音与提醒'],
   ['记录','回看专注记录、手账与年度热力图','更多 → 学习手账',[
    '航海日志可查最近的值班详情，专注统计里可看周报。手账汇总已结算时长，点年度热力图中的日期能回看当天。',
    '保存手账图片会带上前三项完成标题。分享前请检查内容。年度图只含统计。'],'notebook','学习手账'],
   ['记录','换设备、升级与备份迁移','设置 → 数据 → 备份迁移',[
    '记录保存在本地。移动 HTML、换设备或清理浏览器前，点「另存备份」保存 JSON。备份不含照片和进行中的计时。',
    '新设备打开 HTML，结束计时后进入备份迁移，导入 JSON。确认前可先另存当前进度，以免覆盖。',
    '给朋友只需发送原版 HTML，个人记录不会随文件发送。刷新页面后专注会暂停。'],'statsBackup','备份迁移']
  ]
 }
 function open(which){
  const isKeys=which==='keys',items=topics();
  const tab=(a,t,on)=>'<button data-act="'+a+'" aria-pressed="'+on+'">'+t+'</button>';
  const tabs='<div class="gdTabs">'+tab('help','功能手册',!isKeys)+tab('keys','快捷键',isKeys)+'</div>';
  const categories=['全部',...new Set(items.map(i=>i[0]))];
  const tools='<div class="gdTools"><input id="gdQuery" type="search" aria-label="搜索手册" placeholder="搜索功能，如提醒、剧情、备份" maxlength="48"><div class="gdTabs gdCats">'+categories.map((s,i)=>'<button aria-pressed="'+(!i)+'">'+s+'</button>').join('')+'</div></div>';
  const cards=items.map(([cat,title,path,steps,a,label])=>{
   const blocked=a==='job'&&run&&!run.rest?'本轮专注结束后可切换任务':a==='mode'&&run?'本轮结束后可更换巡查方式':'';
   return '<details><summary>'+title+'</summary><div><b>'+path+'</b><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+(blocked?'<small>'+blocked+'</small>':btn(a,'前往'+label+'　›','gdGo'))+'</div></details>'
  }).join('');
  dialog(isKeys?'keys':'help',isKeys?'快捷键':'功能手册',isKeys?'mini':'book',tabs+(isKeys?shortcuts():tools+'<div class="gdCards">'+cards+'</div><p id="gdEmpty" hidden>没找到相关内容。试试更短的词，或点「全部」重置。</p>'),
   btn('settings','返回设置','secondary')+(isKeys||run?btn('close','完成'):btn('demo','体验 1 分钟')));
  const content=box.querySelector('.content');
  if(!isKeys){
   const search=$('#gdQuery'),cats=$$('.gdCats button'),list=$$('.gdCards details');
   function filter(category=0){
    const query=search.value.trim().toLowerCase();
    const q=({金币:'灯塔币',投喂:'点心',存档:'备份',换机:'迁移',攻略:'第一次',galgame:'剧情',监督:'巡查',监控:'巡查',倒计日:'倒数日',白噪音:'环境声音',打卡:'手账',重复计划:'每周',改名字:'改名'})[query]||query;
    cats.forEach((b,i)=>b.setAttribute('aria-pressed',i===category));
    const matches=list.filter((d,i)=>{
     d.hidden=category?items[i][0]!==categories[category]:!d.textContent.toLowerCase().includes(String(q));
     d.open=false;return !d.hidden
    });
    if(matches.length)matches[0].open=true;
    $('#gdEmpty').hidden=!!matches.length;content.scrollTop=0
   }
   search.oninput=()=>filter();
   cats.forEach((b,i)=>b.onclick=()=>{search.value='';filter(i)});
   list.forEach(d=>d.ontoggle=()=>{
    if(!d.open||!d.isConnected)return;
    list.forEach(other=>{if(other!==d)other.open=false});
    const top=d.getBoundingClientRect().top-content.getBoundingClientRect().top;
    if(top<0||(top+d.offsetHeight>content.clientHeight&&d!==list.find(item=>!item.hidden)))content.scrollTop+=top-4
   });
   list[which==='lives'?2:0].open=true
  }
  box.querySelector('.close').focus({preventScroll:true})
 }
 return {entry,shortcut,open}
})();
