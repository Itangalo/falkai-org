---
title: "A few thoughts on o1: is it a hybrid?"
date: 2024-09-13
permalink: /2024/09/13/a-few-thoughts-on-o1-is-it-a-hybrid/
description: "It's been a bit more than a day since OpenAI released o1 (preview and mini). I have tested a bit, read quite a bit and watched a bit. I'm left with some…"
lang: en
imported: true
---
![](/images/blogg/2024/09/dallc2b7e-2024-09-13-22.34.31-modern-abstract-geometric-style-with-a-professional-and-clean-aesthetic.-the-design-focuses-on-sharp-precise-lines-and-a-limited-color-palette-with-.webp)

It's been a bit more than a day since OpenAI released o1 (preview and mini). I have tested a bit, read quite a bit and watched a bit. I'm left with some questions. This short blog post summarizes my initial thoughts and questions.

**Update 2024-09-16: o1 is *not* a hybrid. See link under "follow-ups" further down.**

## Agents and system 2

Ever since ChatGPT (or before), it has been more or less clear that LLMs basically perform [what Daniel Kahneman popularized as "system 1"](https://en.wikipedia.org/wiki/Thinking,_Fast_and_Slow) – they blurt out something based on gut instinct. This method is efficient for something that you are highly familiar with, but not so good for tasks where you need to plan or reason. For this you need "system 2".

The need for system 2 is what brought about [AutoGPT](https://github.com/Significant-Gravitas/AutoGPT)(April 2023), soon to be called "agents" and followed by many other similar projects. The AI agents basically do this (but most of them don't tick all these boxes):

1.  Take a complex task or a goal, and use an LLM to analyze it and break it down into subtasks.
2.  Take a subtask and select a suitable tool for completing it. (Tools could be web services, locally available software, creating and running custom code, web or database searches, calling another AI, or whatnot.)
3.  Evaluate the result of a subtask, and iterate when needed.
4.  Synthesize the subtask results into a final result, and deliver it.

This workflow is managed by quite clever software, but the heavy lifting is done by LLMs (at least when it comes to creating a plan and executing it).

Creating AI models that are better at planning and reasoning has been a goal for AI companies for some time now. The "usual" AI models have gotten better at this. A year ago you would have to prompt GPT-4 to think something through step by step before answering, but nowadays it often replies with a step-by-step approach even if you don't ask for it.

## Is o1 a model + software hybrid?

And then o1 was released, described as a model "designed to spend more time thinking before \[it\] respond\[s\]" and being able to ". They can "reason through complex tasks and solve harder problems than previous models".

To me, the behaviour of o1 is very similar to the AI agents that have been around for some time. The highly varying amount of time it spends "thinking" feels more like it's creating a plan and executing it by multiple calls to an LLM, than a single LLM output.

On top of this, [OpenAI writes that o1 has hidden chains of thoughts](https://openai.com/index/learning-to-reason-with-llms/), which makes me believe even more that what we see o1 produce isn't really the result of an AI model (like standard chatbots do), but a hybrid with an LLM called by agent scaffolding software.

`We believe that a hidden chain of thought presents a unique opportunity for monitoring models. Assuming it is faithful and legible, the hidden chain of thought allows us to "read the mind" of the model`**` `**`and understand its thought process. For example, in the future we may wish to monitor the chain of thought for signs of manipulating the user. However, for this to work the model must have freedom to express its thoughts in unaltered form, so we cannot train any policy compliance or user preferences onto the chain of thought. We also do not want to make an unaligned chain of thought directly visible to users.`

`Therefore, after weighing multiple factors including user experience, competitive advantage, and the option to pursue the chain of thought monitoring, we have decided not to show the raw chains of thought to users. We acknowledge this decision has disadvantages. We strive to partially make up for it by teaching the model to reproduce any useful ideas from the chain of thought in the answer. For the o1 model series we show a model-generated summary of the chain of thought.`

The underlying model is obviously better than previous models at creating plans and executing parts of plans, but the leap presented by o1 seems to me be a combination of new model and improved ways of creating agentic software. This makes o1 less revolutionary, in my view. (But still both interesting and impressive, I should add.)

## What's in a name?

From bits I've picked up, I gather that o1 is what has previously been called Strawberry (and also Q-star/Q\*). It is *not* Orion. But I'm not sure, and I would love it if OpenAI could be more clear on this instead of fueling rumours.

Also, I perceive that o1 is the GPT-5 people have been waiting for. But it's not called GPT-5, since OpenAI is "[resetting the counter back to 1 and naming this series OpenAI o1](https://openai.com/index/introducing-openai-o1-preview/)" due to significant advancements in reasoning capacity.

This change of name makes me wonder: Is o1 not a generative pretrained transformer? More specifically: Is it not a pure transformer, but also uses other architectures? I also wonder if "o" stands for Orion.

I'd love to hear your thoughts. Please share in a comment.

## Follow-ups

2024-09-15: David Shapiro has [a video where he talks about this, and more](https://youtu.be/tMWMuJF-JFo?si=MPYPfURz50UIk_1X). (Thanks to [Gunnar Ehn](https://www.linkedin.com/in/gunnar-ehn-417b4517/) for pointing me to the video!)

2024-09-16: **No, o1 is a model, not a system.** [Some 20 minutes from the end in this episode from Latent Space](https://pca.st/1ghzo1fb?t=5920.0), there are questions and answers with some OpenAI people. They state clearly that o1 is a model, not a system. (And a model that can do really long reasoning.)
