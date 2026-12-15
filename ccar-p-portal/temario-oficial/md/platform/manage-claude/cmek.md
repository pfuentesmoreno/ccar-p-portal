# Customer-managed encryption keys

Source: https://platform.claude.com/docs/en/manage-claude/cmek.md

> Customer-managed encryption keys

```yaml
title: Customer-managed encryption keys
url: https://platform.claude.com/docs/en/manage-claude/cmek
description: Use a key you hold in your own cloud to encrypt data that Claude stores.
```

Ask Claude about this feature

```text
Read https://platform.claude.com/docs/en/manage-claude/cmek and explain customer-managed encryption keys
```

With customer-managed encryption keys (CMEK), you create a key in your own AWS KMS, Google Cloud KMS, or Azure Key Vault. Anthropic uses it to encrypt certain data at rest. The key stays under your control, so you can rotate it, audit its use, and remove Anthropic’s access.

## Choose your setup page

Choose the service that holds your key. [Claude Models on Google Cloud (Anthropic managed)](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/anthropic-managed) uses Google Cloud KMS keys. Claude Platform on AWS uses AWS KMS but has its own page.

<div class="x-cardgroup">

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-aws-kms">AWS KMS</a></p>

For Claude Platform and Claude Enterprise.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-google-cloud-kms">Google Cloud KMS</a></p>

For Claude Platform, Claude Enterprise, and Claude Models on Google Cloud (Anthropic managed).

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-azure-key-vault">Azure Key Vault</a></p>

For Claude Platform and Claude Enterprise.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-claude-platform-on-aws">Claude Platform on AWS</a></p>

For organizations whose Claude Console sidebar shows **Account managed by AWS**.

</div>

</div>

On Claude Platform, you can also [add and attach an encryption key with the Admin API](https://platform.claude.com/docs/en/manage-claude/cmek-admin-api).

## Understand CMEK before you set it up

Which product you use decides what your key encrypts, what stays under Anthropic’s key, and which features turn off or change.

<div class="x-cardgroup">

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-how-it-works">How CMEK works</a></p>

How your key protects data, when it takes effect, and what you can see.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-data-retention">CMEK, data retention, and ZDR</a></p>

Using a key with zero data retention (ZDR), and what Anthropic can preserve outside your key.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-coverage-claude-platform">What CMEK covers on Claude Platform</a></p>

Look up a feature or a kind of data.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/cmek-coverage-claude-enterprise">What CMEK covers on Claude Enterprise</a></p>

Look up a feature, and see what your users will notice.

</div>

</div>

## What you commit to

* Once you attach a key, you [can’t remove or replace it](https://platform.claude.com/docs/en/manage-claude/cmek-key-lifecycle#what-each-action-does).
* Your key protects only data written [after it takes effect](https://platform.claude.com/docs/en/manage-claude/cmek-how-it-works#when-your-key-takes-effect).
* If your key is deleted, Anthropic can’t recover the data it protects. Within about an hour of disabling your key, Anthropic can no longer decrypt that data. See [What each action does](https://platform.claude.com/docs/en/manage-claude/cmek-key-lifecycle#what-each-action-does).
* On Claude Platform, a workspace with a key [must retain data](https://platform.claude.com/docs/en/manage-claude/cmek-data-retention#data-retention).
* When Anthropic approves your whole organization for CMEK, it also enables [Access Transparency](https://platform.claude.com/docs/en/manage-claude/access-transparency#access-transparency-with-customer-managed-keys) for that organization. On Claude Platform or Claude Models on Google Cloud (Anthropic managed), if you got access through [Enterprise Frontier Safeguards](https://platform.claude.com/docs/en/manage-claude/enterprise-frontier-safeguards/overview) or Enterprise Data Controls, attaching your first key turns on Access Transparency instead, unless it’s already on. Organizations with Access Transparency can’t call the Claude API directly from a browser.
* On Claude Platform on AWS, with access through Enterprise Frontier Safeguards, attaching a key to a workspace turns on Access Transparency for that workspace only.

## Who can use CMEK

CMEK is optional. To turn it on for an eligible organization, contact your Anthropic account team. You need one of these roles to set it up:

* Claude Platform: Organization Admin
* Claude Platform on AWS: Admin
* Claude Models on Google Cloud (Anthropic managed): [Claude Admin](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/anthropic-managed#iam-roles) (`roles/claude.admin`)
* Claude Enterprise: Owner or Primary Owner

## After setup

* [What happens when you rotate, disable, or delete your encryption key](https://platform.claude.com/docs/en/manage-claude/cmek-key-lifecycle)
* [Troubleshoot CMEK](https://platform.claude.com/docs/en/manage-claude/cmek-troubleshooting)
