/// Node Modules
import * as zlib from 'node:zlib';
import * as stream from 'node:stream';

/// Vendor Modules
import tar from 'tar-stream';

/// Package Modules
import { Metadata } from '../metadata';
import { Solution } from '../solution';

//  PUBLIC METHODS  //

/**
 * Handles extracting just the available blog posts.
 * @param tarball               Repository tarball.
 */
export async function Extract(tarball = Metadata.tarball) {
    // show that we are attempting to fetch our details
    console.log(`Fetching: '${tarball}'`);

    // prepare the core response to fetch the required tarball
    const bearer = process.env.GITHUB_ACCESS_TOKEN;
    const agent = { 'User-Agent': 'node-fetch-repo' };
    const auth: object = bearer ? { Authorization: `Bearer ${bearer}` } : {};
    const response = await fetch(tarball, { headers: { ...agent, ...auth } });

    // check if we failed to request anything
    if (!response.ok) throw new Error(`Failed to fetch tarball: ${response.status} ${response.statusText}`);

    // prepare our in-memory extraction handler
    const target = 'README.md';
    const extract = tar.extract();
    const body = response.body as any;
    const solutions: Solution[] = [];

    // prepare a simple entry handler for each available file
    extract.on('entry', (header, stream, next) => {
        // get the resulting cleaned path we require
        const cleaned = header.name.split('/').slice(1);

        // check for a valid target file with at least two nestings
        const invalid = header.type !== 'file' || cleaned.length < 3 || cleaned.at(-1) !== target;

        // check if we have a suitable target file now
        if (invalid) return (stream.resume(), next());

        // show the current entry that we have found
        console.log(`Found Entry: '${cleaned.join('/')}'`);

        // we should read the incoming file now
        const chunks: Buffer[] = [];
        stream.on('data', (chunk) => chunks.push(chunk as Buffer));
        stream.on('end', () => {
            const solution = new Solution(Buffer.concat(chunks));
            (solutions.push(solution), next()); // jump to next now
        });
    });

    // prepare some iterative details now
    let downloaded = 0;
    const total = Number(response.headers.get('content-length')) || 0;

    // prepare a progress handler for gunzip
    const progress = new stream.Transform({
        transform(chunk, _, callback) {
            const percent = (((downloaded += chunk.length) / total) * 100).toFixed(2);
            process.stdout.write(`\rProgress: ${percent}% (${downloaded} / ${total} bytes)`);
            callback(null, chunk); // continue transforming our details now
        },
    });

    // convert our response to a suitable extraction pipeline
    await stream.promises.pipeline(stream.Readable.fromWeb(body), progress, zlib.createGunzip(), extract);

    // show some final details to the user now
    process.stdout.write(`\rDownloaded: ${total} bytes, Extracted: ${solutions.length} solutions\n`);

    // return the resulting files extracted now as solutions
    return solutions;
}
