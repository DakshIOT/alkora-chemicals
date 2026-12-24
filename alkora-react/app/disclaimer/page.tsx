import PageShell from '../../components/PageShell';
import {meta} from '../../lib/seo';
import {policyPage} from '../../lib/templates';
export const metadata=meta('disclaimer');
export default function Page(){return <PageShell html={policyPage('disclaimer')}/>}
