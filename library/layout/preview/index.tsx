/// Vendor Modules
import { ClockIcon } from 'lucide-react';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { findParent, Node } from 'fumadocs-core/page-tree';

/// Website Modules
import { Source } from '@rroessler/source';
import { Anchor, Badge, Brand, Button, Date } from '@rroessler/components';

/** Overview Component. */
export interface Preview extends Preview.Props {}
export async function Preview({ route, limit, title, filter, placard = Preview.Placard }: Preview) {
    // prepare the set of files to be used here
    const root = findParent(Source.Loader.content.getPageTree(), route);

    // prepare the pages and ensure we sort them as required
    const nodes = root?.children.toSorted(Preview.Sort) ?? [];

    // prepare a suitable filter to be used now
    const filtered = nodes.filter((node) => {
        if (typeof filter === 'undefined') return true;
        else if (typeof filter === 'function') return filter(node);
        else if (node.type !== 'page') return false;
        else return node.url.includes(filter);
    });

    // convert our items into suitable values now
    const cards = await Promise.all(filtered.slice(0, limit).map(placard));
    const wrapped = <Cards key="cards" children={cards} />;

    // and return the resulting items now
    return [
        title && <h2 key="header" className="my-4 pb-2" children={title} />,
        cards.length ? wrapped : <p key="empty">There are currently no items to display!</p>,
    ];
}

export namespace Preview {
    //  TYPEDEFS  //

    /** Preview Component Properties. */
    export interface Props {
        route: string;
        title?: string;
        limit?: number;
        placard?: typeof Placard;
        filter?: string | ((node: Node) => boolean);
    }

    /** Card Component. */
    export type Placard = Node;
    export function Placard(node: Placard) {
        // get the incoming page to be used
        const page = m_page(node);
        if (!page) return null;

        // prepare the title early since always used
        const title = page.type === 'advent' ? page.data.banner : page.data.title;
        const repository = page.type !== 'blog' ? m_repository(page.data.repo) : null;

        // for advent of code we emit a smaller version of cards
        if (page.type === 'advent') {
            return (
                <Card key={page.url} title="" className="relative col-span-full">
                    <Anchor href={page.url} className="absolute inset-0 " />
                    <div className="flex justify-between font-bold" children={[title, repository]} />
                </Card>
            );
        }

        // prepare the all the details that we will show
        const reading = m_reading(page.data.readingTime?.text);
        const date = page.type === 'blog' ? Date({ value: page.data.date }) : null;
        const tags = <span key="tags" className="flex gap-2" children={m_tags(page.data.tags)} />;
        const description = <div key="description" className="mb-4" children={page.data.description + '.'} />;

        // prepare all the required details to components.
        const extra = <div key="extra" className="flex justify-between" children={[tags, repository ?? reading]} />;

        // construct our resulting page now
        return (
            <Card key={page.url} title="" className="relative col-span-full">
                <Anchor href={page.url} className="absolute inset-0 " />
                <div className="flex justify-between font-bold pb-3 mb-3 border-b" children={[title, date]} />
                <div className="flex flex-col" children={[description, extra]} />
            </Card>
        );
    }

    /**
     * Handles sorting preview nodes.
     * @param ln                    Left-most node.
     * @param rn                    Right-most node.
     */
    export function Sort(ln: Node, rn: Node) {
        // ignore items that are exactly the same
        if (ln.type !== 'page' || rn.type !== 'page') return 0;

        // convert to a suitable page now
        const lp = Source.Loader.content.getNodePage(ln);
        if (!lp || lp.type === 'docs') return 0;

        // convert to a suitable page now
        const rp = Source.Loader.content.getNodePage(rn);
        if (!rp || rp.type === 'docs') return 0;

        // should be able to sort them as needed now
        if (lp.type !== 'blog' || rp.type !== 'blog') return lp.data.title.localeCompare(rp.data.title);
        return new Date.Underlying(rp.data.date).getTime() - new Date.Underlying(lp.data.date).getTime();
    }

    //  PRIVATE METHODS  //

    function m_page(node: Placard) {
        // stop early if there is no valid input
        if (node.type !== 'page') return;

        // convert to a suitable page now
        const page = Source.Loader.content.getNodePage(node);
        return page && page.type !== 'docs' ? page : undefined;
    }

    /**
     * Constructs the view tags.
     * @param tags              Tags to show.
     */
    function m_tags(tags: string[] = []) {
        return Array.from(new Set(tags)).map((tag, ii) => (
            <Badge key={tag} className={ii > 0 ? 'hidden sm:inline-block' : undefined} children={tag} />
        ));
    }

    /**
     * Constructs reading time details.
     * @param reading               Reading time.
     */
    function m_reading(reading?: string) {
        // ignore if we have no reading details
        if (typeof reading === 'undefined') return null;

        // construct the resulting item now
        return (
            <span key="reading-time" className="flex align-center">
                <ClockIcon size="18" />
                &nbsp;
                {reading}
            </span>
        );
    }

    /**
     * Constructs a repository link.
     * @param repo                  Repository value.
     */
    function m_repository(repo?: string) {
        // ignore if we have no repository backing
        if (typeof repo === 'undefined') return null;

        // construct the resulting item now
        return (
            <Button
                key="repo"
                variant="secondary"
                size="icon-xs"
                className="z-1"
                href={`${repo}`}
                children={<Brand.GitHub />}
            />
        );
    }
}
