import PageShell from '../../components/PageShell';
import {meta} from '../../lib/seo';
import {pageContact} from '../../lib/templates';
export const metadata=meta('contact');
export default function Page(){return <PageShell html={pageContact()}/>;}
