# KitabGhar – things to do before the final demo

- [ ] Khalti: replace the PUBLIC sample key in backend/.env with my own key
      1. Sign up as a merchant at https://dev.khalti.com/ (OTP 987654)
      2. Copy the "Live secret key" from Keys
      3. Replace the KHALTI_SECRET_KEY line in backend/.env
      4. Restart the backend (Ctrl+C, npm run dev)
- [ ] Change the MongoDB password and the Gmail app password (they were shared in chat)
- [ ] Test a real Khalti payment (Khalti sandbox was down on 20 Dec):
      buy a book → pay with 9800000001 / MPIN 1111 / OTP 987654 → check "My purchases" and that the book shows Sold

- [ ] After deploy: set NEXT_PUBLIC_SITE_URL in Vercel to the real site address, then test the share image preview on Messenger/WhatsApp
- [ ] Decide: should the uploaded share image also show on the website (e.g. home page banner)?
