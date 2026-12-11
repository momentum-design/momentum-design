import { join } from 'path';
import {
  Logger,
  generateMetadata,
} from '@momentum-design/telemetry';
import { Command } from '../../models';
import { compress, Git, Yarn } from '../../utils';
import GetPackages from '../get-packages';

import CONSTANTS from './constants';
import { Config, Options } from './types';

const PACKAGE = 'automation';

const logger = Logger.child(generateMetadata(PACKAGE, 'create-release'));

class CreateRelease extends Command {
  public static override execute(): Promise<string> {
    const config = Command.parse<Config, Options>(CreateRelease.CONSTANTS.OPTIONS);

    return CreateRelease.process(config)
      .then((results) => results.map((line) => `${line}`).join(''));
  }

  public static async process(config: Config): Promise<Array<string>> {
    const { releaseVersion, ...getPackagesConfig } = config;

    const [, previous] = await Git.list(config['commit-index']);
    const packages = await GetPackages.process({ ...getPackagesConfig });
    const affected = (await Yarn.list(previous.commit)).map((value) => value.name);
    logger.info(`Affected packages: ${affected}`);
    const affectedPackages = packages.collection.filter((pack) => affected.includes(pack.package));
    logger.info(`Affected package within get packages config: ${affectedPackages.map((pack) => pack.package)}`);
    const intersection = affectedPackages.filter((pack) => config.targets.includes(pack.package));
    logger.info(`Affected package within targets: ${JSON.stringify(intersection)}`);
    if (!(intersection.length > 0)) {
      logger.warn('No packages matched, skipping release');
      return Promise.resolve(['No packages matched, skipping release\n']);
    }
    if (releaseVersion && intersection.length > 1) {
      throw new Error('"--release-version" can only be used when releasing a single package');
    }
    const releases = await Promise.all(intersection.map(async (pack) => {
      const packdef = await pack.readDefinition();
      logger.info(`Building release for package: ${pack.name}`);
      const pkg = packdef.package;
      logger.info(`Archive path: ${join(process.cwd(), packdef.path)}`);
      const targz = join(process.cwd(), packdef.path);
      logger.info(`Compressing archive for release: ${targz}`);
      const dist = await compress(targz);
      logger.info(`Compressed archive: ${dist}`);
      const title = packdef.name;
      const version = releaseVersion || packdef.definition.version;
      const tag = `${pkg}@${version}`;
      logger.info(`Getting commit history with commit index: ${config['commit-index']}`);
      const commitLog = await Git.list(config['commit-index']);
      const latestCommit = commitLog[0];
      const pullRequestDescription = await Git.getPullRequestDetails(latestCommit.commit);
      const releaseNotes = '## $title\r\n$body';

      // escaping double quotes and backticks in the body to avoid breakages in the pipeline
      const escapedBody = pullRequestDescription[0].body.replace(/(["`])/g, '\\$1');
      const notes = releaseNotes
        .replace('$title', pullRequestDescription[0].title)
        .replace('$body', escapedBody)
        .concat(`\r\n ### PR Link:\n${pullRequestDescription[0].html_url}`)
        .concat(`\r\n ### Package:\nhttps://www.npmjs.com/package/${pkg}/v/${version}`);

      return {
        dist,
        tag,
        title,
        notes,
      };
    }));
    const result = await Promise.all(
      releases.map(
        async (
          release,
        ) => `Released: ${await Git.release(release.tag, release.title, release.notes, release.dist)}`,
      ),
    );
    result.forEach((res) => {
      logger.info(res);
    });
    return result;
  }

  public static override get CONSTANTS(): typeof CONSTANTS {
    return structuredClone(CONSTANTS);
  }
}

export default CreateRelease;
