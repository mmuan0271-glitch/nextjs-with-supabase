Where does your code live? Inside Github.

Where does your data live, and what is stored there right now? My data lives in Supabase, and my primary data base is stored there.

How does a change get from Claude Code to the live site? List the steps. 
Make changes — Ask Codex to edit the code.
Verify them — Codex runs checks and tests the app.
Commit and push — Save the changes to a Git branch on GitHub.
Review a preview — If your host supports it, it builds a preview deployment.
Merge into main — Merge the approved changes through a pull request.
Deploy — A host such as Vercel automatically builds and deploys main if GitHub integration is configured.
Check the live site — In Vercel's Deployments tab, confirm the production deployment succeeded and its source commit matches `main`. Then open the live site and verify the change.

What will you need to add to turn this into your team's app? Use your product manager's feature list. The app must have our version of collecting users data and creating a simple profile called (Smart profile eligibility) onboarding flow where youth input their Age/Grade and ZIP Code. The app must automatically hide or flag programs that require a specific age or residency. And we will make sure there is a term and service agreement since we want a more sensitive agreement.

 ![Sign up page](signup.png)
 ![Sign up page](Supabase.png)
 ![Sign up page](Login.png)
 ![Sign up page](Beforesite.png)
 ![Sign up page](Aftersite.png)
