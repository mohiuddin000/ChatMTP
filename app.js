import Groq from "groq-sdk";
import readline from "node:readline/promises";
import { tavily } from "@tavily/core";
//const { tavily } = require("@tavily/core");
const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });
    const messages = [
        {
            role: "system",
            content: `You are Jarvis, a samrt personal assistant.Who answer the asked question.
            Use the webSearch tool to search the web for relevant information when needed.
            current date and time = ${new Date().toUTCString()}`,
        },
        // {
        //     role: "user",
        //     content: "hi ",
        //     //"when was iphone 16 launched?
        // },
    ];

    while (true) {
        const question = await rl.question("You: ");

        if (question === "exit" || question === "quit" || question === "bye") {
            break;
        }

        messages.push({
            role: "user",
            content: question,
        });
        while (true) {
            const complition = await groq.chat.completions.create({
                temperature: 0,
                model: "llama-3.3-70b-versatile",
                messages: messages,
                tools: [
                    {
                        type: "function",
                        function: {
                            name: "webSearch",
                            description:
                                "Useful for when you need to answer questions about current events or the current state of the world. Use this to search the web for relevant information.",
                            parameters: {
                                type: "object",
                                properties: {
                                    query: {
                                        type: "string",
                                        description:
                                            "the search query to perform search on web",
                                    },
                                },
                                required: ["query"],
                            },
                        },
                    },
                ],
                tool_choice: "auto",
            });

            messages.push(complition.choices[0].message);

            const toolCalls = complition.choices[0].message.tool_calls;

            if (!toolCalls) {
                console.log(
                    `assistant: ${complition.choices[0].message.content}`
                );
                break;
            }

            for (const tool of toolCalls) {
                // console.log("tool call:", tool);

                const functionName = tool.function.name;
                const functionParams = tool.function.arguments;

                if (functionName === "webSearch") {
                    const toolResult = await webSearch(
                        JSON.parse(functionParams)
                    );
                    // console.log("tool result:", toolResult);
                    // console.log("yaha aaya");
                    messages.push({
                        tool_call_id: tool.id,
                        role: "tool",
                        name: functionName,
                        content: toolResult,
                    });
                }
            }

            //  console.log("messages before final call:", messages);
        }
    }

    rl.close();
}

main();

async function webSearch({ query }) {
    console.log("calling web search....");

    const response = await tvly.search(query);
    // console.log("web search response:", response);

    const finalResult = response.results
        .map((result) => result.content)
        .join("\n\n");

    // console.log("final result:", finalResult);
    return finalResult;
    // return "iphone 16 was launched on 16 september 2024";
}
