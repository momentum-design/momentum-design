import { Page, expect, TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createHtmlReport } from 'axe-html-reporter';

import CONSTANTS from '../constants';

interface Accessibility {
  page: Page;
  testInfo: TestInfo;
}

/**
 * Contains common `accessibility` utils, which are useful when doing accessibility tests
 */
class Accessibility {
  constructor(page: Page, testInfo: TestInfo) {
    this.page = page;
    this.testInfo = testInfo;
  }

  /**
   * Attaches the provided scan results as HTML
   * to the test report
   * @param accessibilityScanResults - scan results
   */
  async attachA11yResults(testResultsName: string, accessibilityScanResults: any) {
    const browserName = this.page.context()?.browser()?.browserType().name() ?? 'unknown';
    const fileName = `accessibility-scan-results-${testResultsName.split(' ').join('-')}-${browserName}.html`;

    const htmlContent = createHtmlReport({
      results: accessibilityScanResults,
      options: {
        projectKey: `"${this.testInfo.title}"`,
        outputDir: './',
        reportFileName: fileName,
        doNotCreateReportFile: true,
      },
    });

    await this.testInfo.attach(fileName, { body: htmlContent, contentType: 'text/html' });
  }

  /**
   * Checks for Accessibility violations by scanning the whole
   * page with axe-core, using the specific accessibility WCAG tags to check
   * and disabled rules. The results will be attached as a JSON file
   * to the test report afterwards.
   *
   * This function will fail if there are any accessibility violations.
   */
  async checkForA11yViolations(
    testResultsName: string,
    shouldCheck = true,
    options: {
      tags?: string[];
      rules?: string[];
      exclusions?: string[];
      inclusions?: string[];
    } = {},
  ) {
    const { exclusions, inclusions, rules, tags } = { ...CONSTANTS.DEFAULT_ACCESSIBILITY_SCAN_OPTIONS, ...options };
    const accessibilityScanner = new AxeBuilder({ page: this.page }).withTags(tags).disableRules(rules);

    exclusions?.forEach(exclusion => {
      accessibilityScanner.exclude(exclusion);
    });

    inclusions?.forEach(inclusion => {
      accessibilityScanner.include(inclusion);
    });

    const accessibilityScanResults = await accessibilityScanner.analyze();

    await this.attachA11yResults(testResultsName, accessibilityScanResults);

    if (shouldCheck) {
      expect(accessibilityScanResults.violations).toEqual([]);
    }
  }

  /**
   * Returns whether Chromium excludes the first light DOM element matching `selector` from the accessibility tree.
   * Playwright's role queries ignore `inert`, so this reads the tree through the Chrome DevTools Protocol.
   * Only works in Chromium.
   */
  async isIgnoredInAccessibilityTree(selector: string): Promise<boolean> {
    const cdp = await this.page.context().newCDPSession(this.page);
    try {
      const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
      const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
      return nodes[0].ignored;
    } finally {
      await cdp.detach();
    }
  }
}

export default Accessibility;
