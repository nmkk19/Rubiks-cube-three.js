# Kostka Rubika 3D

Projekt edukacyjny w JavaScript i Three.js. Kostka zaczyna w stanie ułożonym. Aplikacja zapisuje obroty i potrafi odwrócić ich kolejność oraz kierunek. Nie jest to solver dowolnego stanu kostki.

## Uruchomienie (Windows / VS Code)

Wymagany Node.js 22.12+ (lub nowsza wspierana wersja) i npm. Rozpakuj ZIP, otwórz folder rubiks-cube w VS Code, a następnie terminal (Terminal > New Terminal). W katalogu zawierającym package.json wykonaj:

```sh
npm install
npm run dev
```

Otwórz adres podany przez Vite (zwykle http://localhost:5173). Nie otwieraj index.html bezpośrednio z dysku. Serwer zatrzymasz Ctrl+C.

## Sterowanie

- Przeciąganie myszy obraca kamerę, kółko zmienia zoom.
- Kliknięcie powierzchni albo przycisk R/L/U/D/F/B wybiera ścianę.
- W prawo / w lewo wykonuje obrót o 90° patrząc na wybraną ścianę z zewnątrz.
- Wymieszaj wykonuje 15 losowych ruchów i zapisuje je w historii.
- Cofnij ruch odwraca ostatni ruch. Ułóż kostkę odwraca wszystkie ruchy po kolei.
- Resetuj przywraca stan początkowy bez animacji i czyści historię.
- Podczas animacji przyciski ruchów są zablokowane. Historia jest przechowywana w RAM; odświeżenie strony resetuje kostkę.

## Matematyka

Każdy z 27 elementów ma pozycję p = (x,y,z), gdzie współrzędne logiczne należą do {-1,0,1}, oraz macierz orientacji Q (3×3). Początkowo Q jest macierzą jednostkową.

Dla kąta a, c = cos(a), s = sin(a):

```
Rx = [ 1  0  0 ]    Ry = [ c  0  s ]    Rz = [ c -s  0 ]
     [ 0  c -s ]         [ 0  1  0 ]         [ s  c  0 ]
     [ 0  s  c ]         [-s  0  c ]         [ 0  0  1 ]
```

Nowa pozycja: p' = R p. Nowa orientacja: Q' = R Q. Macierze i ich mnożenie implementujemy samodzielnie w rotation.js, korzystając z Math.sin i Math.cos. Three.js konwertuje wynik do kwaternionu na potrzeby renderowania. Dla każdej ściany wybieramy 9 elementów według bieżącej współrzędnej: R/L to x=±1, U/D to y=±1, F/B to z=±1.

Dla kierunku d=1 (zgodnie z zegarem od zewnątrz) lub d=-1, kąt względem dodatniej osi wynosi -layer*d*PI/2. Animacja liczy macierz dla aktualnego kąta od 0 do wartości docelowej, za każdym razem względem stanu sprzed ruchu. Na końcu zaokrąglamy pozycje i macierze orientacji, eliminując dryf numeryczny.

## Algorytm cofania

Historia to stos LIFO. Każdy ruch zapisuje nazwę ściany i kierunek. Pobieramy ostatni ruch, wykonujemy animację z przeciwnym kierunkiem, po zakończeniu usuwamy ruch ze stosu. Powtarzamy do opróżnienia historii. Przykład: R U F' -> F U' R'. Złożoność O(n) dla n ruchów (kostka ma stały rozmiar). Cofanie działa, ponieważ R(a)^(-1) = R(-a).

## Pliki

- index.html – interfejs HTML
- src/main.js – sterowanie, wybór ścian Raycasterem, synchronizacja animacji
- src/scene.js – kamera, renderer i OrbitControls
- src/cube.js – model 3D i animacja
- src/rotation.js – własna matematyka obrotów i stan logiczny
- src/history.js – stos historii
- src/style.css – wygląd
- tests/rotation.test.js – testy jednostkowe

## Testowanie

`npm test` uruchamia testy matematyki (bez potrzeby instalowania Three.js). `npm run build` tworzy wersję produkcyjną w dist, `npm run preview` pozwala ją obejrzeć.

Test ręczny: obróć każdą ścianę, sprawdź wybór myszą, wymieszaj i ułóż kostkę, sprawdź czy licznik wraca do zera oraz czy blokada przycisków działa podczas animacji.

## GitHub

Utwórz puste repozytorium na GitHub (bez dodatkowego README), następnie w terminalu projektu:

```sh
git init
git add .
git commit -m "Implement interactive Rubik cube"
git branch -M main
git remote add origin https://github.com/TWOJ_LOGIN/TWOJE_REPO.git
git push -u origin main
```

Podmień adres na adres swojego repozytorium. Jeżeli Git wymaga konfiguracji, ustaw git config --global user.name i user.email. Nie dodawaj node_modules ani dist (są w .gitignore). Po npm install zachowaj wygenerowany package-lock.json w repozytorium.

Opcjonalna publikacja: w repozytorium Settings > Pages > Source wybierz GitHub Actions. Dołączony workflow .github/workflows/pages.yml buduje projekt, uruchamia testy i publikuje dist. Po ustawieniu źródła uruchom workflow ręcznie w Actions, jeśli wcześniejszy przebieg się nie powiódł.

## Dokumentacja

- https://threejs.org/docs/
- https://vite.dev/guide/
