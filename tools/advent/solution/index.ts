/// Node Modules
import * as fs from 'node:fs';
import * as path from 'node:path';

/// Package Modules
import { Metadata } from '../metadata';

/** Advent of Code Solution Holder. */
export class Solution {
    //  PROPERTIES  //

    private readonly m_banner: string;
    private readonly m_content: string;

    //  CONSTRUCTORS  //

    /**
     * Constructs a solution instance.
     * @param content               Content to parse.
     */
    constructor(content: Buffer) {
        // split based on the incoming lines
        const lines = content.toString('utf-8').split(/\r?\n/);

        // set the initial line to banner
        this.m_banner = lines[0].slice(2);

        // and then merge the final ones as content
        this.m_content = lines.slice(2).join('\n');
    }

    //  PUBLIC METHODS  //

    /** Gets the title date. */
    public title(): string {
        const { year, day } = this.date();
        return `${year}-12-${day}`;
    }

    /** Gets the current date details. */
    public date(): { readonly year: string; readonly day: string } {
        const [year, , day] = this.m_banner.split(': ')[0].split('-');
        return { year, day }; // return the resulting details now
    }

    /** Gets the underlying banner. */
    public banner(): string {
        return this.m_banner;
    }

    /** Gets the available content. */
    public content(): string {
        return this.m_content;
    }

    /** Prepares a header value. */
    public bookends(): [string, string] {
        // get the baseline date details
        const { year, day } = this.date();

        // prepare some more common links
        const href = `${Metadata.website}${year}/day/${+day}`;
        const repo = `${Metadata.tree}/${year}-12/${day}`;

        // join a suitable header together
        const header = [
            '---',
            `title: '${this.title()}'`,
            `banner: '${this.banner()}'`,
            `href: ${href}`,
            `description: 'Advent of Code ${year}, Day ${+day} in Sabre'`,
            `repo: ${repo}`,
            '---',
        ];

        // join a suitable footer together
        const footer = [
            '## Quick Links',
            '',
            `- [Advent of Code ${year}, Day ${+day}](${href})`,
            `- [Source Code for Today's Challenge](${repo})`,
            `- [Sabre Programming Language Website](https://sabre.rroessler.io)`,
        ];

        // return our resulting bookends
        return [header.join('\n'), footer.join('\n')];
    }

    /** Extracts a solution to a suitable location. */
    public async extract(): Promise<void> {
        // prepare the bookends to be used
        const [header, footer] = this.bookends();

        // prepare the full content to be used now
        const content = `${header}\n\n${this.m_content}\n${footer}`;

        // prepare the file-path to be used
        const fp = path.resolve(Metadata.outdir, this.title());

        // and emplace at the desired location now
        await fs.promises.writeFile(fp + '.md', content);
    }
}
