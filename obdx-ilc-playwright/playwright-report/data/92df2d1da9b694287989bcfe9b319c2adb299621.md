# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ilc-create.spec.ts >> Create Import Letter of Credit — ILC-INL >> TC-ILC-002: Login with invalid credentials should show error
- Location: tests\ilc-create.spec.ts:157:7

# Error details

```
TimeoutError: page.waitForFunction: Timeout 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e4]:
    - toolbar [ref=e9]:
      - generic "Selected colour mode is Light" [ref=e10]:
        - button "Selected colour mode is Light" [ref=e11] [cursor=pointer]:
          - generic [ref=e12]:
            - generic [ref=e13]: 麗
            - generic [ref=e14]: Selected colour mode is Light
            - generic [ref=e15]: 
            - text: 麗  
      - button "Selected Language is English" [ref=e17] [cursor=pointer]:
        - generic [ref=e18]:
          - generic [ref=e19]: English
          - generic [ref=e20]: 
      - button "Current Entity is Default Business Unit" [ref=e22] [cursor=pointer]:
        - generic [ref=e23]:
          - generic [ref=e24]: Default Business Unit
          - generic [ref=e25]: 
    - link "Skip to main content" [ref=e26] [cursor=pointer]:
      - /url: "#maincontent"
    - generic [ref=e27]:
      - text: 麗  麗     
      - main [ref=e29]:
        - generic [ref=e47]:
          - generic [ref=e48]: Invalid Username and/or Password.
          - generic [ref=e50]:
            - generic [ref=e57]:
              - generic [ref=e60]: Username
              - textbox "Username" [ref=e61]:
                - /placeholder: ""
                - text: invaliduser
            - generic [ref=e67]:
              - generic [ref=e68]:
                - generic [ref=e71]: Password
                - textbox "Password" [ref=e72]:
                  - /placeholder: ""
                  - text: WrongPass@999
              - button "Show password." [ref=e74] [cursor=pointer]:
                - generic [ref=e75]: 
          - generic [ref=e76]:
            - link "Forgot Password" [ref=e77] [cursor=pointer]:
              - /url: "#"
            - text: /
            - link "Username" [ref=e78] [cursor=pointer]:
              - /url: "#"
          - button "Login" [active] [ref=e80] [cursor=pointer]:
            - generic [ref=e82]: Login
      - contentinfo:
        - generic:
          - generic:
            - log
  - text:        
```

# Test source

```ts
  1  | import { Page, expect } from '@playwright/test';
  2  | import { WaitHelper } from '../utils/waitHelper';
  3  | 
  4  | /**
  5  |  * Login Page — OBDX 25.1
  6  |  * URL: /home.html?ojr=login-form-main
  7  |  *
  8  |  * Real locators captured from live DOM:
  9  |  *   input[type="text"]     → Username field (first)
  10 |  *   input[type="password"] → Password field (first)
  11 |  *   button "Login"         → Login submit button
  12 |  */
  13 | export class LoginPage {
  14 |   private readonly usernameInput = this.page.locator('input[type="text"]').first();
  15 |   private readonly passwordInput = this.page.locator('input[type="password"]').first();
  16 |   private readonly loginButton   = this.page.locator('button', { hasText: 'Login' }).first();
  17 | 
  18 |   private wait: WaitHelper;
  19 | 
  20 |   constructor(private page: Page) {
  21 |     this.wait = new WaitHelper(page);
  22 |   }
  23 | 
  24 |   async navigate(): Promise<void> {
  25 |     await this.page.goto('/home.html?ojr=login-form-main');
  26 |     await this.usernameInput.waitFor({ state: 'visible', timeout: 30000 });
  27 |   }
  28 | 
  29 |   async login(username: string, password: string): Promise<void> {
  30 |     await this.usernameInput.fill(username);
  31 |     await this.passwordInput.fill(password);
  32 |     await this.loginButton.click();
  33 |     // Wait until we leave the login page
> 34 |     await this.page.waitForFunction(
     |                     ^ TimeoutError: page.waitForFunction: Timeout 30000ms exceeded.
  35 |       () => !window.location.href.includes('login-form-main'),
  36 |       { timeout: 30000 }
  37 |     );
  38 |   }
  39 | 
  40 |   async assertLoginError(): Promise<void> {
  41 |     await expect(
  42 |       this.page.locator('.oj-message-error-text, [class*="error"]').first()
  43 |     ).toBeVisible({ timeout: 5000 });
  44 |   }
  45 | }
  46 | 
```