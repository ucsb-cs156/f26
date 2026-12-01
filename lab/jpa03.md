---
description: "Configuring OAuth, Database for Spring Boot Backend"
assigned: 2026-10-08
due: 2026-10-15 23:59
layout: default
title: jpa03
nav_order: 100
ready: false
qxx: f26
layout: default
parent: lab
course_org: https://github.com/ucsb-cs156-f26
course_org_name: ucsb-cs156-f26
starter_repo: https://github.com/ucsb-cs156-f26/STARTER-jpa03
example_running_app: https://jpa03-staff.dokku-00.cs.ucsb.edu/
office_hours_page: https://ucsb-cs156.github.io/f26/office-hours
software_install_url: https://ucsb-cs156.github.io/f26/info/software.html
staff_emails: "djensen@ucsb.edu,sanjaychandrasekaran@ucsb.edu,katelarrick@ucsb.edu,divyanipunj@ucsb.edu,samuelzhu@ucsb.edu,dgkirschbaum@ucsb.edu,phtcon@ucsb.edu"
---

{% assign help_channel = "help-" | append: page.title %}

# {{page.title}} - {{page.description}}

<style>
  tt {white-space: pre; font-size: 80%;}
  code {white-space: pre}
  pre {white-space: pre}
  :not(pre) > code, tt {white-space: pre-wrap;}
</style>

{% include drop_down_style.html %}

For due date: see jpa03 on Gradescope.



## Instructions for jpa03

If you run into problems, let us know on the {% include slack.html channel=help_channel %} channel on the slack.

{% include drop_down_style.html %}

This is an **individual** lab on the topic of deploying
backend only Java web apps that use OAuth and Databases, using Dokku.

You may cooperate with one or more pair partners from your team to help in debugging and understanding the lab, but each person should complete the lab separately for themselves.

## Goal

The goal of this lab is to learn about some of the techniques and tools that you will need while working on upcoming assignments and the legacy code project. By the end of this lab, you'll have deployed your own copy of the starter code repo (<{{page.starter_repo}}>) on both localhost and Dokku.

The app that you’ll be deploying doesn’t do much beyond demonstrating some *very* basic features:
* It allows users to login and logout using a Google account
* It allows the developer to configure some users as "admins" through setting an environment variable (`ADMIN_EMAILS`)
* It allows admin users to see who has logged in to the app in the past (by storing
  each login in a database), and to see which users have admin credentials.

This app is a full-stack web app with:
* A back-end built in Spring Boot (the code for this is under the directory `./src`, plus the `pom.xml` at the top level
* OAuth integration; this allows the app to have a "login/logout" feature based on Google Accounts (e.g. your UCSB Google Account)
* A SQL database, which runs using H2 (an in-memory database) on localhost, and using Postgres when running on Dokku.
* Automatic generation of javadoc, jacoco, and pitest web pages for both
  the production code (`main` branch) and all branches that have
  open pull requests targetting the `main` branch.

The configuration and deployment of the app can be broken down into several parts:
* Deciding on the name of your dokku app, which determines the web address where it will run
* Configuring Google OAuth (this can be tested on localhost first)
* Setting up the dokku app
* Configuring a postgres database on Dokku
* Connecting it to a Github repo
* Configuring https
* Putting a link to your running app in your `README.md`, so that the Gradescope autograder can find it

Here is an example of the app you'll be implementing, up and running. Try logging in with your UCSB Google Credentials:

* <{{page.example_running_app}}>

You should see the following home page when you load this app:

<img width="593" height="213" alt="Home page reading 'This is the homepage for jpa03 which is simply a backend with no frontend.' with a list: 'Not logged in', a 'Login' link, 'Roles:' showing ROLE_ANONYMOUS, and links 'Swagger API Links' and 'H2 console (only on localhost)'" src="https://github.com/user-attachments/assets/d4785532-94ef-4e3b-a418-4d8d7e5c132d" />

Try clicking the `login` button.  You should be presented with the opportunity to login using your UCSB Google credentials.  After that, you should see something like this:

<img width="734" height="251" alt="Same home page after logging in: 'Currently logged in as' followed by a UCSB email address, a 'Logout' link, 'Roles:' listing OAUTH2_USER, ROLE_ADMIN, ROLE_MEMBER, ROLE_USER and three SCOPE entries, and links 'Swagger API Links' and 'H2 console (only on localhost)'" src="https://github.com/user-attachments/assets/f1b89dad-97b3-46eb-a9e3-77623d16843f" />

The three remaining links allow you to:
* logout
* access the Swagger page, which is where we can see documentation for all of our endpoints (we'll talk more about this over the course of the lab)
* access the H2 Database console, but only on localhost—not on dokku.  This link will give an error when running on dokku, and that is normal behavior.

As we'll see later in this lab, the Swagger links allow you to do so called *CRUD* operations on a database table:
* Create (via a POST web request)
* Read (via a GET web request)
* Update (via a PUT web request)
* Destroy (via a DELETE web request)

The two database tables that can be maintained by the backend of this app are:

<table>
<thead><tr><th>UCSB Dates</th><th>ToDos</th></tr></thead>
<tbody><tr><td><img width="442" height="323" alt="Swagger listing headed 'UCSBDates' with five endpoints: GET /api/ucsbdates 'Get a single date', PUT /api/ucsbdates 'Update a single date', DELETE /api/ucsbdates 'Delete a UCSBDate', POST /api/ucsbdates/post 'Create a new date', GET /api/ucsbdates/all 'List all ucsb dates'" src="https://github.com/user-attachments/assets/a3fb4bbd-bbd8-45ee-a5eb-233102f45593" />
</td><td><img width="771" height="536" alt="Swagger listing headed 'Todos' with nine endpoints: GET, PUT and DELETE /api/todos for the current user's todo; GET, PUT and DELETE /api/todos/admin for any user's todo (admin only); POST /api/todos/post to create one; GET /api/todos/all for this user's todos; GET /api/todos/admin/all for all todos" src="https://github.com/user-attachments/assets/ee3769ea-2113-4de3-b381-f511ba62ca98" />
</td></tr></tbody>
</table>

In this lab, you will be mostly concentrating on how to *configure* an app that has these capabilities on dokku.  There is a later assignment (team01) where we'll be focusing on how to actually add new endpoints into the app for additional database tables.

A note on how to use these instructions: this page is your "home base" for the lab.  Several of the steps below send you to the `README.md` file in your repo, or to other pages, for the details.  Each time, we'll tell you which part to do, and where to stop.  When you get to that point, **come back to this page** and continue from where you left off.

In particular, you are not finished when your app is running on Dokku: Step 5 and Step 6 on this page are what make it possible for your work to be graded.

So, let's get started!

## Step 1: Create your repo

There should already be a repo for you under the course organization
with a name in this format:

* <tt>{{page.course_org}}/{{page.title}}-<i>githubid</i></tt>

where <tt><i>github</i></tt> is your github id.

If not, create one for yourself following that naming convention;
it should initially be public, and empty (no `README`, license or
`.gitignore`.)

Clone that repo somewhere and cd into it.

<details markdown="1">
<summary markdown="1">
A reminder on how to clone a repo
</summary>

As in previous labs, you should have a directory somewhere, perhaps `~/cs156` in which you clone the repos you work on in this course.

`cd` into that directory, then use `git clone` followed by the url for your repo, e.g.

<tt>cd ~/cs156</tt><br />
<tt>git clone git@github.com:{{page.course_org_name}}/{{page.title}}-<i>yourGithubid</i>.git</tt><br />
<tt>cd {{page.title}}-<i>yourGithubid</i></tt>
  
</details>

Then add this remote:

<tt>git remote add starter {{page.starter_repo}}</tt>

That sets up `starter` as a remote with the code from this github repo:
* <{{page.starter_repo}}>

Then do:

```
git checkout -b main
git pull starter main
git push origin main
```

## Step 2: Configure Actions and Github Pages

In this step, we'll:
* Enable Github Actions if not already enabled
* Set up Github Pages
* Check that the Github Pages app for the repo is building properly


### Step 2.1: Enable Github Actions (if not already enabled)

Go to the webpage for your repo on Github, e.g. <tt>https://github.com/{{page.course_org_name}}/{{page.title}}-<i>yourGithubLogin</i></tt>.  Find the `Actions` tab on your repo.  

The menu will look like this: the `Actions` tab is fourth from the left:

<img width="1048" alt="GitHub repository ucsb-cs156-s25/jpa03-pconrad with its row of tabs: Code, Issues, Pull requests, Actions, Projects, Wiki, Security, Insights, Settings" src="https://github.com/user-attachments/assets/330f4487-cb2b-41eb-99c3-a27a47cca3d0" />

When you click on the `Actions` tab, it should look like one of the images below, depending on whether Actions are already enabled or not.
* Note that you can click on the images below to zoom in on them.

<table>
<thead>
<tr>
<th>
If GitHub Actions are not yet enabled:
</th>
<th>
If GitHub Actions are already enabled:
</th>
</tr>
</thead>
<tbody>
<tr>
<td>
<img width="476" alt="Actions tab with the heading 'Workflows aren't being run on this repository', the message 'GitHub Actions is not currently enabled on this repository.' and a green 'Enable Actions on this repository' button" src="https://github.com/user-attachments/assets/a7e42344-8591-47de-88db-fd41c2ab36a0" />  
</td>
<td>
<img width="984" alt="Actions tab with an 'All workflows' sidebar listing workflows such as '02-gh-pages-rebuild-part-1' and '10-backend-unit: Java Unit tests', and a list headed '2 workflow runs' whose first run has a green check mark" src="https://github.com/user-attachments/assets/01dc2c3f-ac2f-43f5-b57b-70acf3308f16" />  
</td>
</tr>
</tbody>
</table>

If it looks like the one on the left, click the green button that says "Enable Actions on this Repository".

### Step 2.2: Enable Github Pages

Next, visit the file [`docs/github-pages.md`]({{page.starter_repo}}/blob/main/docs/github-pages.md) on GitHub or in your repo.

* **Follow all of the instructions in that file**

When you've completed this step, on your main repo page on Github, the link at right under `About` (near the Gear icon) should take you to the Github Pages for your repo; it should look like this:

<img width="375" alt="'About' section of a GitHub repo page with a gear icon and, below it, a link that starts 'ucsb-cs156-s25.github.io/jpa03-pcon' and is cut off" src="https://github.com/user-attachments/assets/4113c0b3-147e-46af-a784-8b60633c565a" />

The link will be of the form: <tt>https://{{page.course_org_name}}.github.io/jpa03-<i>yourGithubId</i></tt>, where <tt><i>yourGithubId</i></tt> is replaced by your Github Id.   Click on the link, and:
* you should see a page like this one (this image only shows the top portion of the page, not the entire page.)
* the links to `javadoc`, `jacoco`, and `pitest` should all work (i.e. they are not dead links).

<img width="620" alt="Web page at ucsb-cs156-s25.github.io/jpa03-pconrad titled 'Documentation for jpa03-pconrad', with 'Source Repo' and 'Github Actions' links, a 'Documentation' table with a 'javadoc' link, and a 'Test Coverage' table with 'jacoco' and 'pitest' links" src="https://github.com/user-attachments/assets/9865af73-9ce9-4508-b25d-dd98a09287bf" />

If this is *not* what you see: 

* Look through the instructions again here, and be sure that you've completed *every* step. [`docs/github-pages.md`]({{page.starter_repo}}/blob/main/docs/github-pages.md)
  
## Step 3: Configure your app for localhost as documented in the README.md

Before we start configuring your app, let's take just a moment to learn what OAuth is.

### About OAuth

OAuth is a protocol that allows you to delegate the login/logout
functionality (user authentication) to a third party such as
Google, Facebook, GitHub, Twitter, etc.  If you've ever used
a website that allows you to "Login with Google", "Login With Facebook", or "Login with Github" then chances are good that app was built using OAuth.

Indeed, you've already encountered an examples of GitHub OAuth earlier in the course when you used your GitHub account to log into the <https://frontiers.dokku-00.cs.ucsb.edu> app.

When implementing a website that can store information and making it available on the public internet it's important to *secure the site;* otherwise, bad actors may fill your database with unsavory material.

One choice is to implement our own username/password authentication, but I want to strongly caution you: if you take on the responsibility of storing passwords, you are assuming a lot of risk.  The problem is that people reuse passwords, so even if you think that your site isn't that important, the problem is that the passwords you are storing might be the same ones folks are using for other sensitive apps.

Using OAuth sidesteps this issue:
* Your app never actually sees the password the user enters; it is entered on a page that is hosted by Google (or Facebook, or Github, or whoever is providing the OAuth service.)
* The user doesn't need to come up with a new username or password; they can use one they already have.

Implementing OAuth can be tricky at first, but once you get the hang of it, it's far easier than everything you would need to do to really work with usernames/passwords securely and safely.

### First, decide on the name of your Dokku app

You won't create your app on Dokku until Step 4.  But you need to decide *now* what it is going to be called, because the Google OAuth setup that you are about to do asks for the web address where your app will be running on Dokku, and that address has the name of the app in it.

Fortunately, there isn't much to decide:

* The name of your Dokku app is <tt>{{page.title}}-<i>yourGithubId</i></tt>, i.e. the same as the name of your repo.
  (If your Github Id has uppercase letters in it, use lowercase letters instead; Dokku app names can't contain uppercase letters.)
* Your Dokku machine is <tt>dokku-<i>xx</i>.cs.ucsb.edu</tt>, where <tt><i>xx</i></tt> is your two-digit team/dokku number; it's the same machine that you used for jpa01 and jpa02.

So the web address of your app is going to be:

<tt>https://{{page.title}}-<i>yourGithubId</i>.dokku-<i>xx</i>.cs.ucsb.edu</tt>

Write that address down, with your own Github Id and dokku number filled in.  You'll need it in three places, and it has to be the same in all three:

1. In this step, when you set up Google OAuth.  The instructions will ask you for an "Authorized redirect URI" for Dokku, and they refer to the name of your app as <tt><i>myappname</i></tt>.  For this lab, what you enter there is:

   <tt>https://{{page.title}}-<i>yourGithubId</i>.dokku-<i>xx</i>.cs.ucsb.edu/login/oauth2/code/google</tt>
2. In Step 4, when you create the app on Dokku with <tt>dokku apps:create {{page.title}}-<i>yourGithubId</i></tt>, and in each of the `dokku` commands that follow.
3. In Step 5, when you put a link to your running app in your `README.md`.

It may seem strange to give Google the address of an app that doesn't exist yet, but it's fine: Google just stores the address, and doesn't use it until someone tries to log in to the app at that address.  What matters is that the name you use when you create the app in Step 4 matches what you entered here; if it doesn't, you'll get an error from Google when you try to log in to your app on Dokku.

### Steps to Configure your app

The next step is to read through the [`README.md`]({{page.starter_repo}}/blob/main/README.md) and configure your app for localhost as indicated there.

As shown in the [`README.md`]({{page.starter_repo}}/blob/main/README.md), these steps include the following.  Each of these is documented in files linked to from the [`README.md`]({{page.starter_repo}}/blob/main/README.md) file so we won't repeat those here; we'll just link to them.

1. [Configuring GitHub Pages for the documentation]({{page.starter_repo}}/tree/main#configuring-github-pages-for-the-documentation)
   - You already did this in Step 2.2, so there is nothing more to do for this one.
2. [Getting Started on localhost]({{page.starter_repo}}/tree/main#getting-started-on-localhost), which includes:
   - Setting up Google OAuth credentials (this is where you'll need the address that you wrote down above)
   - Entering those credential in the `.env` file

**Where to stop, and where to come back to:** for now, do only the parts that are about `localhost`.  Stop when you get to either of these headings:

* `Getting Started on Dokku` in the `README.md`
* `Configuring dokku apps for OAuth` in `docs/oauth.md`

When you get there, come back to this page and continue from here.  We'll get to Dokku in Step 4.

Before you run any `mvn` commands, make sure your terminal is using the Java version this course requires,
Java {{site.java_version}} (the SDKMAN distribution <tt>{{site.jdk_distribution}}</tt>), as described in the
[software installation instructions]({{page.software_install_url}}):

```bash
sdk use java {{site.jdk_distribution}}
sdk use maven {{site.maven_version}}
java -version
mvn --version
```

Both `java -version` and `mvn --version` should report Java {{site.java_version}}. If you see a different Java version, or a Maven older than the
version listed in the [software installation instructions]({{page.software_install_url}}), fix that first; otherwise you may see confusing build errors
(for example, an older JaCoCo or Pitest complaining about an `Unsupported class file major version`).
The starter code also includes a Maven Wrapper, so `./mvnw` can be used in place of `mvn` in any of the commands below.

Once the app is configured, you should be able to run it with:

```
mvn spring-boot:run
```

This command should be run from the command line, after doing `cd` commands to get inside the directory where your <tt>jpa03-<i>yourGithubId</i></tt>repo is cloned.

You should then be able to open the website on <http://localhost:8080> and succesfully login, and logout.

Make sure that works before proceeding to the next step.

### The `.env` file  should *not* be committed to GitHub

I already made this point, but I really, really want to emphasize it.

One of the values in the `.env` file is called a client *secret* for a reason.

If it leaks, it can be used for nefarious purposes to compromise the security of your account; so don't let it leak!

Never, ever, commit those to GitHub, and try to only share them in DMs on Slack (not in public channels).

Security starts with making smart choices about how to handle credentials and tokens. The stakes get higher when you start being trusted with credentials and tokens at an employer, so learning how to handle these with care now is a part of developing good developer habits.

The staff reserve the right to deduct points if we find that you have committed your `.env` file to GitHub.

### Green check ✅, not red X ❌

Once you've completed your setup, GitHub Actions should be running on the main branch with
a green check, not a red X.  If there are problems there,
address those as best you can before submitting.

### Explaning the `H2-Console` and `Swagger` links.

You may have noticed two extra links on your localhost version of the app:
* `H2-Console` is a link that is typically only available when running on localhost.  It provides access to database features for the database that is used when we run on localhost, which uses software called H2.  This link can be used to bring up H2 and look directly into the database tables that are present in the application.
* `Swagger` is a link that takes you to a special page that is automatically generated from the backend controller code.   This page allows you to interact directly with backend api endpoint, endpoints that often (though not always) take inputs, and typically (though not always) return their responses in JSON format.

You are encourged to take a look at each of these.   We'll be using them extensively later in the course. 

Note that when we run our application on Dokku, we typically do *not* use H2, but a different database called Postgres, so we don't use the H2-Console there; it's typically only for when we are running on localhost.   We will, however, sometimes enable swagger access when running on dokku.  We'll discuss this more at a later step in the lab.

## Step 4: Configure your app to run on Dokku

Once all of this is true:
* configured so that it can be run on `localhost` with `mvn spring-boot:run`
* when running on localhost, you can login with your UCSB Google Credentials
* the repo shows a green check, and not a red X on the main Github page (i.e. the Github Actions are running successfully)
* the Github pages site comes up, and your main repo page is configured with a link to it, as shown below.

Then you ae ready to try to get your app up and running on Dokku.

Here's what the upper right hand corner of your main repo page should look like after configuring Github Pages:

<img width="326" height="99" alt="'About' section of a GitHub repo page with a gear icon and, below it, a link that starts 'ucsb-cs156-f25.github.io/jpa03-pcon' and is cut off" src="https://github.com/user-attachments/assets/216af037-912f-473d-8c51-4dc16d4488ba" />

The steps to get your app up and running on Dokku are documented here:

* <https://ucsb-cs156.github.io/topics/dokku/deploying_an_app.html>

Wherever those instructions say <tt><i>appname</i></tt>, use <tt>{{page.title}}-<i>yourGithubId</i></tt>, the name that you decided on in Step 3.

The `Getting Started on Dokku` section of your `README.md` links to [`docs/dokku.md`]({{page.starter_repo}}/blob/main/docs/dokku.md), which has the commands for these same steps already written out for this app (the same list is repeated at the end of `docs/oauth.md`).  Follow whichever version you find easier, but you only need to do the steps once.

Note that there are are *more steps* than in the previous labs, since this app is more complex:
* It requires configuration variables
* It requires a Postgres database
* It requires a special `dokku git` setting (to keep the `.git` directory)
  
Once you've followed these instructions, **come back to this page**, and try logging in to your app.  It should be available at the address that you decided on in Step 3:

<tt>https://{{page.title}}-<i>yourGithubId</i>.dokku-<i>xx</i>.cs.ucsb.edu</tt>

Where:
* <tt><i>yourGithubId</i></tt> is your Github Id
* <tt><i>xx</i></tt> is your two-digit team/dokku number

You should test the following features:

* You should see be able to login with your UCSB Google account
* Navigate to the swagger page
* Find the `GET /admin/users` api endpoint
* For that endpoint, click `Try it Out`, then click `Execute`.

Your output should look similar to that shown here (the line breaks and details may be different, but the 
puncutation and collection of fields should be the same).

```
[{"id":1,"email":"cgaucho@ucsb.edu","googleSub":"10123023023","pictureUrl":"url",
"fullName":"Chris Gaucho","givenName":"Chris","familyName":"Gaucho","emailVerified":true,
"locale":null,"hostedDomain":"ucsb.edu","admin":true}] 
```

If all of that works, you are almost done, but not quite: you still need to do Step 5 and Step 6 below before your work can be graded.


### What if it doesn't work?

If it doesn't work:

* Check on the Slack channel {% include slack.html channel=help_channel %} to see if there are any known issues.
* Ask folks on your own team for help first on your team's slack channel.
* Post a specific question on the {% include slack.html channel=help_channel %} slack channel—note what you were trying to do, what you expected, and what happened instead.  Screenshots or copy/pasted console output is helpful!
* Come to office hours (posted here: <{{page.office_hours_page}}>)
* Ask during class on {% include slack.html channel="help-lecture-discussion" %}

## Step 5: Add link to running app to your README.md file

**Don't skip this step, even if your app is working perfectly on Dokku.**  The Gradescope autograder doesn't know where your app is running; it finds out by reading the link in the `README.md` file in your repo.  If your link isn't there, the autograder can't find your app, so it can't check your deployment, your database, your OAuth setup or your `ADMIN_EMAILS`, even if every one of those is set up correctly.

At the top of your README.md, you'll find this (the link to the example app in your `README.md` may differ a little from the one in this picture):

<img width="500" alt="README headed 'STARTER-jpa03'. A box reads 'TODO: Change link below from the example running app to your own running app', gives the example 'Running at:' https://jpa03-cgaucho.dokku-13.cs.ucsb.edu, and ends 'Then remove this TODO item.' Below it: 'Running at: https://starter-jpa03.dokku-00.cs.ucsb.edu'" src="https://user-images.githubusercontent.com/1119017/235758700-20b3d8cf-d0dc-4182-8e6d-5e6ef551956a.png">

Follow these instructions; i.e.

1. In the line that starts with `Running at:` (the one *below* the `TODO` box, not the example inside it), replace the link to the example app with the link to your own running app on Dokku.  This is the address that you decided on in Step 3:

   <tt>Running at: &lt;https://{{page.title}}-<i>yourGithubId</i>.dokku-<i>xx</i>.cs.ucsb.edu&gt;</tt>

   Use the `https` link, not the `http` link, and leave the rest of the line (the `Running at:` and the `<` and `>` around the link) the way it is.
2. Remove the entire `TODO` box, including the example link inside it, which is not a link to your app.
3. Commit the change, and push it to the `main` branch of your repo on GitHub (replace `xy` with your initials):

   ```
   git add README.md
   git commit -m "xy - add link to running app to README.md"
   git push origin main
   ```

Afterwards it should look something like this (but with your actual Dokku link,
not the example value shown here).

<img width="500" alt="README headed 'STARTER-jpa03' followed directly by the line 'Running at: https://jpa03-cgaucho.dokku-13.cs.ucsb.edu', with no TODO box" src="https://user-images.githubusercontent.com/1119017/235759017-e48fdcf6-abb7-40e7-8ae8-71173113d4cd.png">

To check your work, go to the main page for your repo on GitHub (<tt>https://github.com/{{page.course_org_name}}/{{page.title}}-<i>yourGithubId</i></tt>), and click on the link in the `README.md` that is shown there.  It should take you to *your own* running app.  If it does, you are ready for Step 6.

## Step 6: Submit on Gradescope

Submit on Gradescope to check that you have completed all of the necessary steps.  Be sure that the change to your `README.md` from Step 5 has been pushed to the `main` branch of your repo on GitHub before you submit.

Gradescope will check for the following:

* (10 pts) Deployment link found in README.md 
* (20 pts) Student deployment link is reachable with a 200 code 
* (20 pts) Database is set up correctly
* (20 pts) OAuth2 credentials are set up correctly (you need to log in at least once to check this on your dokku deployment.)
* (10 pts) Repository homepage URL is correct 
* (10 pts) GitHub Actions workflow passes on main 
* (10 pts) GitHub Pages is set up correctly 

**But in addition:** be sure you check each of the following.  Even if you get a perfect score on Gradescope, we may deduct points for any of the following.  We'll check these things outside of Gradescope (though we hope to be able to check them with Gradescope in the future!)

* `ADMIN_EMAILS` should be configured correctly on Dokku (up to -10 points deduction if it isn't).
* There should *not* be a `.env` file commited to your repo (up to -10 points deduction if you did).
* You should *not* have deleted the `.env.SAMPLE` file from your repo (up to -10 points deduction if you didn't.)

### Lost points? Check the link in your README.md first

The autograder uses the link that it finds in your `README.md` (see Step 5) to locate your running app.  That means that each of these checks depends on the first item in the list above (`Deployment link found in README.md`):

* Student deployment link is reachable with a 200 code
* Database is set up correctly
* OAuth2 credentials are set up correctly
* `ADMIN_EMAILS` is configured correctly on Dokku

If the link in your `README.md` is missing, or is not the link to your own running app, these can't be checked at all, and you won't get credit for them *even if all of them are set up correctly on Dokku*.  In that case, the feedback may look as if something is wrong with your database, your OAuth credentials or your `ADMIN_EMAILS`, when the real problem is the link.

So if you lose points on more than one of these items, then before you change anything on Dokku, go back to Step 5, check the link in the `README.md` on the `main` branch of your repo on GitHub, fix it if necessary, and submit again.
  
## Instructor Resources

<details markdown="1">
<summary>
List of tasks the instructor should do prior to releasing this lab.
</summary>

* Create {{page.title}} repos 
* Set up starter code in the course organization, and update links
* Check that Steps 3 through 6 still match the starter code and the autograder.  They refer by name to headings in the starter's `README.md` (`Getting Started on Dokku`) and `docs/oauth.md` (`Configuring dokku apps for OAuth`), to the `Running at:` line and `TODO` box at the top of the `README.md`, and to the items that the autograder checks.
* Create a Gradescope assignment for {{page.title}}
* Make sure the app <{{page.example_running_app}}> is up and running, and is sync'd with the starter code:

  i.e, on dokku-00 for example, do:
  <pre>
  dokku git:sync {{page.title}}-staff {{page.starter_repo}} main
  dokku ps:rebuild {{page.title}}-staff
  </pre>
  
* Remove older users from the database, e.g.
  ```
  dokku postgres:connect jpa03-staff-db
  select * from users;
  delete from users where id>2;
  \q
  ```
* Proofread the instructions in this file, and request that the staff (TAs/LAs do also)
* Consider assigning at least one TA/LA (preferably the one with the least prior experience with the course) to complete the lab in it's entirety to debug the starter code and instructions
* Be sure that the organization settings are set like this, in, for example, <https://github.com/organizations/ucsb-cs156-f26/settings/actions>

  This is needed so that the github actions scripts have write access to the directory.

  <img width="943" alt="'Workflow permissions' settings with 'Read and write permissions' selected, 'Read repository contents and packages permissions' not selected, 'Allow GitHub Actions to create and approve pull requests' unchecked, and a 'Save' button" src="https://github.com/ucsb-cs156/f23/assets/1119017/de8c9efe-7bcd-48a1-97d5-0c0aa68a68db">


  This setting is probabaly also a good idea:

  <img width="972" alt="'Fork pull request workflows from outside collaborators' settings with the third of three options, 'Require approval for all outside collaborators', selected, and a 'Save' button" src="https://github.com/ucsb-cs156/f23/assets/1119017/99fead23-d9d0-4373-a435-466c5ef9e752">


</details>
