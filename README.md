# Uptime Town

A little game that pictures microservices as a city on fire.
It is a simulation. It is not connected to any real servers.

## Run it
    python3 -m http.server 8000      # Windows: py -m http.server 8000
Open http://localhost:8000
(Double-clicking index.html won't work: browsers block modules loaded from files.)

## Read the code in this order
1. js/city.js        the map (lists and objects)
2. js/simulation.js  the rules (functions and loops)
3. js/camera.js      3D to 2D (a little trigonometry)
4. js/draw.js        painting on a canvas
5. js/main.js        game loop and clicks (events)

## Test it (needs Node.js)
    npm test

## Put it online with GitHub Pages
1. Create a public repository called uptime-town on github.com.
2. In this folder:

       git init
       git add .
       git commit -m "Uptime Town first version"
       git branch -M main
       git remote add origin https://github.com/YOUR-NAME/uptime-town.git
       git push -u origin main

3. On GitHub: Settings > Pages > Source "Deploy from a branch" > main, / (root) > Save.
4. Wait a few minutes, then open https://YOUR-NAME.github.io/uptime-town/

## Things to try
- Add a "Search" building in city.js and a route that visits it.
- Change SPRAYS_NEEDED and see how hard the game gets.
- Give one building a faster-spreading fire.
