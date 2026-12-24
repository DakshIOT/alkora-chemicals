import PageShell from '../../components/PageShell';
import {meta} from '../../lib/seo';
import {policyPage} from '../../lib/templates';
export const metadata=meta('shipping');
export default function Page(){return <PageShell html={policyPage('shipping')}/>}
