---
title: CS156 f26
permalink: "/"
layout: default
nav_order: 0
---

# {{site.title}}, {{site.quarter}}

Seating chart and teams: <https://bit.ly/cs156-f26-teams> 

Or, this QR code:

<img width="2000" height="2000" alt="QR code for the seating chart and teams link, bit.ly/cs156-f26-teams" src="https://github.com/user-attachments/assets/0eb1e9e3-0b9a-444e-9e9a-47e246f8516e" />

On Canvas: <{{site.aux_links["Canvas"]}}>

Course Github Org: <https://github.com/ucsb-cs156-f26>

<!-- Legacy Code Project: <https://ucsb-cs156.github.io/f26/lab/project.html> -->

## Thanks

<a href="https://www.chromatic.com/"><img src="https://user-images.githubusercontent.com/321738/84662277-e3db4f80-af1b-11ea-88f5-91d67a5e59f6.png" width="153" height="30" alt="Chromatic" /></a>

We are very grateful to [Chromatic](https://www.chromatic.com/) for providing the visual testing platform that helps us review UI changes and catch visual regressions.  Read more about [how we integrate Chromatic into our projects](https://ucsb-cs156.github.io/topics/chromatic/#what-is-chromatic).

## CS156 tech stack

<img width="704" alt="CMPSC 156 Tech Stack diagram: a grid of tool logos for the frontend, backend and database, with GitHub and Dokku as infrastructure. The list below gives the same information." src="https://github.com/user-attachments/assets/85b51c71-eafd-40f8-a745-e71d7fe95316">

Image credit: Andrew Peng, 2024, Edited P. Conrad, 2024 to add Istanbul, Swagger, Storybook, Chromatic.

The diagram shows:

* **Infrastructure:** GitHub and Dokku
* **Frontend:** React JS and Node, tested with Jest (unit tests), Istanbul (coverage), Stryker (mutation testing), Storybook and Chromatic (visual/interactive testing), and Playwright (end-to-end testing)
* **Backend:** Spring Boot, tested with JUnit 5 (unit tests), JaCoCo (coverage), pitest (mutation testing), Swagger (visual/interactive testing), and WireMock (end-to-end testing)
* **Database:** PostgreSQL and H2
