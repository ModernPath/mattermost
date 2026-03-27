// Shared test setup and UI interaction helpers for org-memory plugin E2E tests.
// Eliminates duplicated initialization logic across spec files.

import type {Page, Locator} from '@playwright/test';
import {test, expect} from '@mattermost/playwright-lib';

export const PLUGIN_ID = 'org-memory';

/**
 * Initialize test environment with plugin active and channels page visible.
 * Configures server settings, ensures the org-memory plugin is enabled,
 * navigates to the channels page, and dismisses onboarding overlays.
 */
export async function setupOrgMemoryTest(pw: any) {
    const {adminClient, user, team, townSquareUrl} = await pw.initSetup();
    const {channelsPage, page} = await pw.testBrowser.login(user);

    await adminClient.patchConfig({
        PluginSettings: {Enable: true, EnableUploads: true},
        ServiceSettings: {EnableOnboardingFlow: false, EnableTutorial: false},
    });

    let pluginActive = false;
    try {
        pluginActive = await pw.isPluginActive(adminClient, PLUGIN_ID);
    } catch {
        // Plugin not installed
    }
    if (!pluginActive) {
        try {
            await adminClient.enablePlugin(PLUGIN_ID);
        } catch {
            test.skip(true, 'org-memory plugin not available');
        }
    }

    await channelsPage.goto();
    await channelsPage.toBeVisible();

    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);

    return {adminClient, user, team, townSquareUrl, channelsPage, page};
}

/**
 * Open the org-memory RHS panel via the app bar icon.
 * Waits for the panel to become visible before returning.
 *
 * @returns The RHS container locator for further assertions.
 */
export async function openOrgMemoryRhs(page: Page, channelsPage: any): Promise<Locator> {
    const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
    await expect(appBarIcon).toBeVisible({timeout: 10000});
    await appBarIcon.click();
    await channelsPage.sidebarRight.toBeVisible();
    return page.locator('#sidebar-right');
}

/**
 * Type a query into the RHS textarea and press Enter to submit.
 */
export async function submitQueryInRhs(rhsContainer: Locator, query: string): Promise<void> {
    const queryInput = rhsContainer.locator('textarea').first();
    await queryInput.fill(query);
    await queryInput.press('Enter');
}
