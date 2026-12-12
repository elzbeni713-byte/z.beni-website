# Your private writing desk (one-time setup)
1. In `admin/config.yml`, replace `YOUR-USERNAME/YOUR-REPO` with your GitHub repo (check the branch too).
2. Copy these files into your project, commit and push. Netlify must deploy from that repo (not drag-and-drop).
3. On GitHub: Settings > Developer settings > Fine-grained tokens. Give access to this repo only, with Contents: Read and write.
4. Open `yoursite/admin/`, choose sign in with token, paste it.
Then add entries under Blog, Beni-diction or Passport to Prose and press Save. The site updates after Netlify redeploys.

Never share the token or put it in a file. Anyone can see the /admin sign-in screen, but only someone with write access to your repo can change anything.
To preview on your computer use `python -m http.server` (double-clicking the HTML will not load the content).
