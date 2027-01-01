# OAuth Final SPA

[![Codacy Badge](https://api.codacy.com/project/badge/Grade/b8102db7e793492ca3d13fff4573f090)](https://app.codacy.com/gh/gary-archer/oauth.websample.final?utm_source=github.com&utm_medium=referral&utm_content=gary-archer/oauth.websample.final&utm_campaign=Badge_Grade)
 
[![Known Vulnerabilities](https://snyk.io/test/github/gary-archer/oauth.websample.final/badge.svg?targetFile=package.json)](https://snyk.io/test/github/gary-archer/oauth.websample.final?targetFile=package.json)

## Overview

The final demo Single Page Application, which aims to meet some [Web Architecture Goals](https://github.com/gary-archer/oauth.blog/tree/master/public/posts/web-architecture-goals.mdx).\
The `Token Handler Pattern` enables the following main behaviors:

- The SPA uses the most secure cookies with no tokens in the browser, to limit the impact of XSS exploits.
- The SPA uses modern productive development with only client side React technology.
- The SPA static content is distributed to hundreds of locations by a CDN for best web performance.
  
The SPA uses basic navigation between views, to render fictional investment resources.  
The SPA uses user attributes from both the OpenID Connect userinfo endpoint and its API.  

![SPA Views](./images/spa-views.png)

## Remote APIs

The SPA calls multiple types of internet APIs:

- An investments API returns data for the SPA's views.
- A token handler issues cookies to the SPA and translates them to access tokens during API requests.

## Online System

The online version uses the AWS CloudFront content delivery network to deliver static content to the browser.\
Login at https://www.authsamples.com/ with the following AWS Cognito test account:

```text
- User: guestuser@example.com
- Password: GuestPassword1
```

## Local Development Quick Start

Run the code sample from a terminal on Linux, macOS or Windows (with Git bash).  
The SPA uses [Real World OAuth Development URLs](https://github.com/gary-archer/oauth.blog/blob/master/public/posts/oauth-domain-setup.mdx) on a local computer.  

### Administrator Setup

You must use admin permissions to configure infrastructure before you run the code.  
First, add DNS entries to your `/etc/hosts` file:

```bash
127.0.0.1 localhost www.authsamples-dev.com
```

Make sure OpenSSL 3+ is installed, specify a secrets folder, then create development certificates:

```bash
export SECRETS_FOLDER="$HOME/secrets"
mkdir -p "$SECRETS_FOLDER"
./certs/create.sh
```

Configure [HTTPS Browser Trust](https://github.com/gary-archer/oauth.blog/blob/master/public/posts/developer-ssl-setup.mdx#configure-operating-system-trust) for the SSL root certificate at the following location:

```text
./certs/authsamples-dev.ca.crt
```

Ensure that Node.js 26+ is installed, then grant it access to listen on port 443:

```bash
sudo setcap 'cap_net_bind_service=+ep' $(which node)
```

### Run the Code

Then run the SPA, which does not require admin permissions:

```bash
./start.sh
```

The browser then opens at `https://www.authsamples-dev.com/` and you can sign in with the test account.\
You can then test all lifecycle operations, including expiry events, multi-tab browsing and multi-tab logout.

## Programming Languages

- The app's code uses TypeScript and its views use React.

## Cloud Infrastructure

The SPA builds to web static content that I deploy to AWS:

- Route 53 provides the DNS hostname for https://www.authsamples.com.
- S3 is the upload point for web static content.
- CloudFront distributes web static content globally, for equal web performance.
- Certificate Manager issues and auto renews the web host's SSL certificate.

## Further Information

- The [Final React SPA](https://github.com/gary-archer/oauth.blog/tree/master/public/posts/final-spa-overview.mdx) posts explain the setup and OAuth integration.
- The [Web Content Delivery]([https://github.com/gary-archer/oauth.websample.final](https://github.com/gary-archer/oauth.blog/blob/master/public/posts/cdn-static-content-delivery.mdx) post explains deployment to a content delivery network.
- The [API Journey - Client Side](https://github.com/gary-archer/oauth.blog/tree/master/public/posts/api-journey-client-side.mdx) post provides details on reliability behaviors.
