# CS193 Final Project
 - Made with ❤️ by Akshat Tewari

## Project goal
 - Reduce Screentime of young adults/teenagers
 - Make it so that they actually want to get off their screens

 ## MVP Scope
 - Chrome extension w/ Supabase authentication
 - Website for the user to put in preferences & make an account
 - Cron job to calculate & update credit score
 - Use the same NextJS Website for the challenges/brain games

## Future Plans
 - Make it an app
 - Let users add their friends to compete for the least usage
 - Look up how long the user has been productive & account for that in the credit score as well

## Tech Stack
 - NextJS: Website that lets the user create their account & manage profioe
 - Flask: Main server for updating user credit score
 - HTML, CSS, JS: Chrome extension
 - Supabase: Data storage



## Setup:
Run `git clone https://github.com/AkTewari123/cs193-project.git` first

## Website Setup:
Run the following commands:
1) `cd screenzen`, followed by `npm i` & `npm run dev`
2) Then, in the `screenzen` directory make a file called `.env` and paste the following keys in:
   ```NEXT_PUBLIC_SUPABASE_URL= https://rjzslpukakgtsyxlojfg.supabase.co```
    ```NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqenNscHVrYWtndHN5eGxvamZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2NzcwMTYsImV4cCI6MjA4NjI1MzAxNn0.2W-Oow156Zfb-m6ZccrVPKN-IVA5gqIm8Z42fUn_AtE```
2) Navigate to [the signup page (/signup)](http://localhost:3000/signup) on localhost
3) After you are signed in, it will navigate to /settings. When you are on that screen put in the settings

## Extension Setup:
1) Go to [chrome://extensions](chrome://extensions)
2) Turn on "developer mode" in the top right of the page
3) Then, click "Load unpacked" on the top left of the page
4) Navigate to the directory that you install the repo, and select the "extension" folder
5) Finally, activate the extension called "ScreenZen"

## Syncing the Extension
1) Once you have installed the chrome extension, have the website up, and have an account, you should pin the extension to your searchbar
2) Finally, go to your dashboard and click "Connect Extension"