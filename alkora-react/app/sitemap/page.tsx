import PageShell from '../../components/PageShell';
import {meta} from '../../lib/seo';
import {pageSitemap} from '../../lib/templates';
import {getCatalog} from '../../lib/catalog';
import {setCatalogData} from '../../lib/data';
export const dynamic='force-dynamic';
export async function generateMetadata(){setCatalogData(await getCatalog());return meta('sitemap');}
export default async function Page(){setCatalogData(await getCatalog());return <PageShell html={pageSitemap()}/>;}
