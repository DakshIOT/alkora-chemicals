import PageShell from '../components/PageShell';
import {meta} from '../lib/seo';
import {page404} from '../lib/templates';
import {getCatalog} from '../lib/catalog';
import {setCatalogData} from '../lib/data';
export async function generateMetadata(){setCatalogData(await getCatalog());return meta('404');}
export default async function NotFound(){setCatalogData(await getCatalog());return <PageShell html={page404('')}/>;}
