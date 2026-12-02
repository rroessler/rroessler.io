/// Vendor Modules
import readingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';
import * as fumadocs from 'fumadocs-mdx/config';

/// Website Modules
import { Schema } from '@rroessler/schema';
import { Language } from '@rroessler/language';

/** Blogs Collection. */
export const blog = m_define('docs/blog', Schema.post);

/** Advent Collection. */
export const advent = m_define('docs/advent', Schema.project);

/** Projects Collection. */
export const snaps = m_define('docs/snaps', Schema.project);

/** Projects Collection. */
export const projects = m_define('docs/projects', Schema.project);

/** Other Collections. */
export const docs = m_define('docs', Schema.page, '!blog', '!snaps', '!projects', '!advent');

/** Fumadocs Configuration. */
export default fumadocs.defineConfig({
    mdxOptions: {
        providerImportSource: '@rroessler/markdown/bootstrap',
        rehypeCodeOptions: {
            langs: [await Language.Sabre.grammar()],
            themes: { light: 'github-light', dark: 'github-dark' },
        },
        remarkPlugins: [
            () => (tree, file: any) => {
                const text = toString(tree);
                const result = readingTime(text);
                file.data.frontmatter.readingTime = result;
            },
        ],
    },
});

//  PRIVATE METHODS  //

/**
 * Handles defining docs collections.
 * @param dir               Directory to bind.
 * @param schema            Associated schema.
 * @param files             Include file patterns.
 */
function m_define<T extends typeof Schema.page>(dir: string, schema: T, ...files: string[]) {
    return fumadocs.defineDocs({
        dir,
        meta: { files: ['**/meta.json'], schema: Schema.meta },
        docs: {
            schema: schema,
            files: ['**/*.md', '**/*.mdx', ...files],
            postprocess: { includeProcessedMarkdown: true },
        },
    });
}
