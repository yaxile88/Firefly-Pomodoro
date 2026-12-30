'use strict';
const aboutWork=(()=>{
 const meta=name=>escapeHTML(document.querySelector('meta[name="'+name+'"]').content);
 const block=(name,body)=>'<details class="abDetail"><summary>'+name+'</summary><div>'+body+'</div></details>';
 function open(){
   const author=meta('author'),version=meta('app-version'),edition='公开版 · '+(basicBuild?'轻量版':'AI 版');
   const hero='<section class="abHarbor"><strong>雾港番茄钟</strong><span>'+version+'　·　'+edition+'</span><p>愿每一段认真度过的时光，都有人陪伴。</p></section>';
   const credits='<div class="abByline"><span>策划与制作</span><b>'+author+'</b><em>免费作品</em></div>';
   const notice='<div class="abNotice"><b>个人非商业同人作品</b><p>本作由作者免费提供，与《崩坏：星穹铁道》官方无隶属或合作关系。作者未授权他人以作者名义收费销售。遇到付费下载，请留意来源。</p></div>';
   const sources=block('素材来源与制作致谢',
    '<p><b>角色与设定</b>　流萤及相关设定来自米哈游《崩坏：星穹铁道》。剧情与对白为同人创作。</p>'+
    '<p><b>美术与开发</b>　角色与场景插画含参考图改绘及 AI 生成内容。OpenAI Codex 辅助编程、文案与测试。</p>'+
    '<p><b>文字剧情</b>　公开版仅显示角色对白，保留环境声与计时提示。</p>');
   const rights=block('版权与转载说明',
    '<p>© 米哈游版权所有</p><p>《崩坏：星穹铁道》素材的权利归米哈游所有，其他内容的相关权利、利益均归各自所有者享有。</p>'+
    '<p>分享时请注明作品名称、作者与版本。修改版请标明改动及发布者，避免与作者原版混淆。请勿冒用作者或官方名义。</p>'+
    '<p>开源代码按相应许可使用。角色、美术、声音等素材另有权利归属，本说明不授予第三方素材的使用权。</p>');
   const privacy=block('隐私与本地存储',
    '<p>任务、计划、留言和学习记录保存在当前浏览器。转发原始 HTML 不会带上个人进度，导出的备份文件可能含个人信息，请妥善保管。</p>'+
    '<p>摄像头和屏幕巡查需要你授权，画面在本机处理。'+(basicBuild?'轻量版摄像头仅检测正脸。':'AI 版默认不保存漏答照片。若单独开启留图，可在「设置 → 数据 → 本地存储」管理照片。')+'</p>'+
    '<p>离线打开即可使用，无需注册或登录。</p>');
   dialog('about','关于作品','lighthouse',hero+credits+notice+sources+rights+privacy+
    btn('aboutLicenses','开源组件与许可全文　›','abLic'),btn('settings','返回设置','secondary')+btn('close','完成'));
   box.querySelector('.close').focus({preventScroll:true})
 }
 function licenses(){
   const pack=$('#visionPack');
   const ai=basicBuild?'':'<li>Ultralytics YOLO11n 与 YOLO11n-Pose · AGPL-3.0，ONNX 导出由 Universidad de León 机器人团队提供</li><li>Microsoft ONNX Runtime Web · MIT</li><li>Google MediaPipe Tasks Vision 与 Face Landmarker · Apache-2.0</li>';
   dialog('aboutLicenses','开源组件与许可','book',
    '<div class="abComponents"><p>项目代码沿用 GNU AGPL v3。第三方组件按各自的许可提供。</p><ul><li>Pico v6 人脸检测 · MIT</li><li>Nunito 拉丁字形 · SIL OFL 1.1</li>'+ai+'</ul></div>'+
    (pack?'<pre id="abText" tabindex="0" aria-label="许可原文"></pre>':'<p>源码目录中的许可文件见 sensor.js、assets/ROUND-LICENSE.txt 和 vision 文件夹。</p>'),
    btn('about','关于作品','secondary')+btn('close','完成'));
   if(pack)$('#abText').textContent=pack.textContent;
   box.querySelector('.close').focus({preventScroll:true})
 }
 return {open,licenses}
})();
