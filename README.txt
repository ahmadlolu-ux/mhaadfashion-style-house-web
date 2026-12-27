MHAADFASHION STYLE HOUSE

The gallery requires an internet connection. Searches retrieve online photos
from Openverse and Wikimedia Commons, with official Pinterest widgets for
selected public pins. Scrolling loads additional results automatically.
Source availability and result counts vary. Search indexes cannot guarantee
that a photograph is newly created, unique, or authentic.

Save to Style House stores a reference in the current browser. It does not
download the photograph or sync saves across devices. Pinterest's own save
button also works according to Pinterest's availability.

ONLINE HOSTING
Deploy this folder as a Node web service. The host supplies PORT. A Render
blueprint is included in render.yaml. Use npm install as the build command
and npm start as the start command. A hosting account and deployment are
still required to obtain a public address.

For broader web image search, set BRAVE_SEARCH_API_KEY in the hosting
service's environment to a Brave Search API key with Image Search access.
Provider pricing and usage limits apply. The gallery works without a key
using its other online sources. Check image rights before republishing.

LOCAL PREVIEW
With Node.js 18 or newer, run npm start in this folder and open
http://127.0.0.1:8765/
