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
1) git clone & make a .env file in root
2) run "cd screenzen", "npm i" & npm run dev
 - use these for the .env:
    NEXT_PUBLIC_SUPABASE_URL= https://rjzslpukakgtsyxlojfg.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqenNscHVrYWtndHN5eGxvamZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2NzcwMTYsImV4cCI6MjA4NjI1MzAxNn0.2W-Oow156Zfb-m6ZccrVPKN-IVA5gqIm8Z42fUn_AtE
 - make an account on /signup & configure your websites on /settings
3) go to chrome://extensions & drag in the "extension" folder
4) activate the extension