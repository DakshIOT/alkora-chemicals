import {fixHtml} from "../lib/fix";
export default function PageShell({html}:{html:string}){
 return <div style={{display:'contents'}} dangerouslySetInnerHTML={{__html:fixHtml(html)}}/>;
}
