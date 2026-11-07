export type LessonIconType =
  | "code"
  | "concept"
  | "terminal"
  | "network"
  | "cpu"
  | "tree";

export interface Lesson {
  id: string;
  number: number;
  title: string;
  sectionTitle: string;
  iconType: LessonIconType;
  passage: string;
}

export type CourseCoverType =
  | "astrolabe"
  | "blueprint"
  | "lattice"
  | "synapse";

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  coverType: CourseCoverType;
  lessons: Lesson[];
}

export interface LessonRecord {
  wpm: number;
  accuracy: number;
}

export interface MagicBookStorageData {
  completedLessonIds: Record<string, LessonRecord>;
}

export const MAGIC_BOOK_STORAGE_KEY = "fabletype_magicbook_v2";
export const MAGIC_BOOK_GLOBAL_PB_KEY = "fabletype_magicbook_global_pb";

export const COURSES: Course[] = [
 {
    id: "javascript-under-the-hood",
    title: "JavaScript Under the Hood",
    subtitle: "From your first script to V8 internals: the complete JavaScript course",
    coverType: "astrolabe",
    lessons: [
      // Section 1: Introduction to JavaScript
      {
        id: "js-1",
        number: 1,
        title: "Introduction to JavaScript",
        sectionTitle: "Introduction to JavaScript",
        iconType: "concept",
        passage:
          "JavaScript is a high level, dynamically typed, multi paradigm programming language created in 1995 to add interactivity to web pages. It is interpreted and just in time compiled, supports functional and object oriented styles, and now runs in browsers, servers, and embedded devices.",
      },
      {
        id: "js-2",
        number: 2,
        title: "Role in Web Development",
        sectionTitle: "Introduction to JavaScript",
        iconType: "network",
        passage:
          "Every web page is built from three layers: HTML for structure, CSS for presentation, and JavaScript for behavior. JavaScript responds to clicks, validates forms, updates content without reloading, talks to servers, and powers full applications, and it is the main programming language browsers run natively.",
      },
      {
        id: "js-3",
        number: 3,
        title: "State of JavaScript in 2026",
        sectionTitle: "Introduction to JavaScript",
        iconType: "concept",
        passage:
          "ECMAScript 2026, the seventeenth edition of the language, was approved in June 2026. TypeScript dominates the annual State of JavaScript survey, Node.js competes with Deno and Bun as a runtime, and the long awaited Temporal date API now ships in Chrome and Firefox.",
      },
      {
        id: "js-4",
        number: 4,
        title: "Future Scope of JavaScript",
        sectionTitle: "Introduction to JavaScript",
        iconType: "tree",
        passage:
          "JavaScript keeps growing through yearly language upgrades, WebAssembly working alongside it, and AI powered developer tools. Proposals like Temporal and explicit resource management are expected in ES2027, while JavaScript remains central to frontend, backend, mobile, desktop, and edge computing careers.",
      },
      {
        id: "js-5",
        number: 5,
        title: "ECMAScript Standard",
        sectionTitle: "Introduction to JavaScript",
        iconType: "concept",
        passage:
          "ECMAScript is the specification that defines the JavaScript language, maintained by the TC39 committee. Since 2015 a new edition ships every year, adding features through a staged proposal process, while transpilers and engine updates bring modern syntax to older environments.",
      },
      {
        id: "js-6",
        number: 6,
        title: "JavaScript Engine vs Runtime",
        sectionTitle: "Introduction to JavaScript",
        iconType: "cpu",
        passage:
          "A JavaScript engine such as V8, SpiderMonkey, or JavaScriptCore parses and executes source code. A runtime wraps the engine with host features like timers, networking, and file access, which is why browsers and Node.js offer different global APIs around identical core language semantics.",
      },
      {
        id: "js-7",
        number: 7,
        title: "Introduction to V8 Engine",
        sectionTitle: "Introduction to JavaScript",
        iconType: "cpu",
        passage:
          "V8 is the open source JavaScript and WebAssembly engine written in C plus plus by Google. It powers Chrome, Edge, and Node.js, compiles JavaScript to machine code instead of only interpreting it, and manages memory with an automatic garbage collector.",
      },
      {
        id: "js-8",
        number: 8,
        title: "How JavaScript Code Executes",
        sectionTitle: "Introduction to JavaScript",
        iconType: "terminal",
        passage:
          "JavaScript code executes in stages. The engine parses source into a syntax tree, generates bytecode, and runs it in an interpreter while hot functions are compiled into optimized machine code. Execution happens inside execution contexts managed by the call stack, one statement at a time.",
      },
      // Section 2: JavaScript Fundamentals
      {
        id: "js-9",
        number: 9,
        title: "Running JavaScript",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "terminal",
        passage:
          "JavaScript can run inside a script tag in an HTML page, from an external file linked with a src attribute, in the browser developer console, or in Node.js from the terminal. Scripts using the defer attribute download in parallel and execute after the document is parsed.",
      },
      {
        id: "js-10",
        number: 10,
        title: "Hello, World Program",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "code",
        passage:
          "The traditional first program prints a greeting using console.log, which writes a message to the developer console. A script can be placed in an HTML file, linked externally, or run with Node.js. Seeing output proves the environment works and begins the habit of experimenting.",
      },
      {
        id: "js-11",
        number: 11,
        title: "Console and Debugging",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "terminal",
        passage:
          "The console object logs values, warnings, errors, and tables while inspecting running code. Developer tools add breakpoints, step execution, call stack inspection, watch expressions, and network panels, letting programmers pause a program and examine variables instead of guessing where defects originate.",
      },
      {
        id: "js-12",
        number: 12,
        title: "Comments in JavaScript",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "code",
        passage:
          "Comments are notes ignored by the engine. Two slashes start a single line comment, and slash star opens a block comment closed by star slash. Good comments explain why code exists rather than repeating what it does, and comments can temporarily disable code during debugging.",
      },
      {
        id: "js-13",
        number: 13,
        title: "Variables: var, let, const",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "code",
        passage:
          "Variables are named bindings to values. The var keyword creates function scoped bindings, while let and const create block scoped bindings. Const prevents reassignment of the identifier, though objects it references can still be mutated. Modern code prefers const by default and let when reassignment is needed.",
      },
      {
        id: "js-14",
        number: 14,
        title: "Primitive Data Types",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "concept",
        passage:
          "JavaScript has seven primitive types: string, number, bigint, boolean, undefined, null, and symbol. Primitives are immutable and compared by value, unlike objects which are compared by reference. The typeof operator reports a primitive type, with the famous quirk that null reports object.",
      },
      {
        id: "js-15",
        number: 15,
        title: "Numbers",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "cpu",
        passage:
          "Every regular number is a double precision sixty four bit floating point value following the IEEE 754 standard. This causes results like zero point one plus zero point two missing exact equality. Special values include Infinity, negative Infinity, and NaN, which is the only value not equal to itself.",
      },
      {
        id: "js-16",
        number: 16,
        title: "Null and Undefined",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "concept",
        passage:
          "Undefined means a variable was declared but has no assigned value, or a property does not exist. Null is an explicit assignment representing intentionally empty. Both are falsy, and accessing a property on either throws a type error, which optional chaining helps avoid safely.",
      },
      {
        id: "js-17",
        number: 17,
        title: "BigInt",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "cpu",
        passage:
          "BigInt represents integers of arbitrary size by appending n to a literal or calling the BigInt function. It solves precision loss beyond the safe integer limit of about nine quadrillion, though it cannot be mixed with regular numbers in arithmetic without explicit conversion, and it does not support decimals.",
      },
      {
        id: "js-18",
        number: 18,
        title: "Operators",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "code",
        passage:
          "Operators combine values into expressions. Arithmetic operators calculate, comparison operators produce booleans, logical operators combine conditions, and assignment operators store results, including shortcuts like plus equals. Precedence and associativity decide evaluation order, and parentheses make intent explicit.",
      },
      {
        id: "js-19",
        number: 19,
        title: "Comparison Operators",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "code",
        passage:
          "Loose equality with double equals applies coercion before comparing, so the number one equals the string one. Strict equality with triple equals compares type and value without conversion. Object.is refines this further by distinguishing positive and negative zero and treating NaN as equal to itself.",
      },
      {
        id: "js-20",
        number: 20,
        title: "Logical Operators",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "network",
        passage:
          "Logical AND and OR operators return one of their operands rather than a boolean, evaluating left to right and stopping early, known as short circuiting. The nullish coalescing operator supplies a fallback only for null or undefined, preserving legitimate falsy values like zero and empty strings.",
      },
      {
        id: "js-21",
        number: 21,
        title: "Type Coercion",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "concept",
        passage:
          "Type coercion is the automatic conversion of values between types. The plus operator favors string concatenation when either operand is a string, while other arithmetic operators convert operands to numbers. Explicit conversion with Number, String, and Boolean makes intent clear and avoids surprising implicit results.",
      },
      {
        id: "js-22",
        number: 22,
        title: "Stack vs Heap Memory",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "cpu",
        passage:
          "Memory is divided into the stack and the heap. The stack stores primitive values and function call frames in fast, ordered, fixed size blocks. The heap stores objects and arrays, and variables hold references pointing there. Copying a primitive copies the value, while copying an object copies the reference.",
      },
      {
        id: "js-23",
        number: 23,
        title: "Memory Heap",
        sectionTitle: "JavaScript Fundamentals",
        iconType: "cpu",
        passage:
          "The memory heap provides an unstructured region of system memory where non-primitive objects, closures, and reference arrays reside. Unlike structured call stack frames, heap allocations remain dynamically referenced by pointers until the garbage collector determines objects are unreachable and safely reclaimed.",
      },
      // Section 3: Control Flow
      {
        id: "js-24",
        number: 24,
        title: "Conditional Statements",
        sectionTitle: "Control Flow",
        iconType: "tree",
        passage:
          "Conditional statements choose which code runs. If tests a condition, else if adds alternatives, and else handles everything remaining. Conditions are judged by truthiness, where falsy values are false, zero, empty string, null, undefined, and NaN, and every other value counts as truthy.",
      },
      {
        id: "js-25",
        number: 25,
        title: "Switch Statement",
        sectionTitle: "Control Flow",
        iconType: "tree",
        passage:
          "A switch statement compares one expression against many case labels using strict equality. Execution falls through to following cases unless a break statement stops it, and a default case handles unmatched values. Switch suits many discrete choices, while if else chains suit ranges and complex conditions.",
      },
      {
        id: "js-26",
        number: 26,
        title: "Ternary Operator",
        sectionTitle: "Control Flow",
        iconType: "code",
        passage:
          "The ternary operator is the only JavaScript operator with three operands: a condition, a result for true, and a result for false. Because it is an expression, it can be assigned or returned directly. Nesting several ternaries quickly harms readability, so use if else instead.",
      },
      {
        id: "js-27",
        number: 27,
        title: "For Loop",
        sectionTitle: "Control Flow",
        iconType: "terminal",
        passage:
          "The for loop combines initialization, condition, and update in one header, making it ideal when the number of repetitions is known. The condition is checked before every pass, and the update runs after each pass. Forgetting to change the counter creates an infinite loop that freezes the page.",
      },
      {
        id: "js-28",
        number: 28,
        title: "While and Do While Loops",
        sectionTitle: "Control Flow",
        iconType: "terminal",
        passage:
          "A while loop checks its condition before each pass and may never run, while a do while loop runs its body once before checking. Both suit situations where the number of repetitions depends on changing data, such as reading input until a valid value arrives.",
      },
      {
        id: "js-29",
        number: 29,
        title: "For of and For in",
        sectionTitle: "Control Flow",
        iconType: "terminal",
        passage:
          "The for of loop iterates over values of iterable objects like arrays, strings, maps, and sets. The for in loop enumerates enumerable string keys of an object, including inherited ones, which makes it a poor choice for arrays. Prefer for of for sequences and Object.entries for objects.",
      },
      {
        id: "js-30",
        number: 30,
        title: "Break and Continue",
        sectionTitle: "Control Flow",
        iconType: "code",
        passage:
          "Break exits the nearest loop or switch immediately, while continue skips to the next iteration. Labels name a statement so that break or continue can target an outer loop from inside nested loops. Used sparingly, they simplify search logic without extra flag variables.",
      },
      // Section 4: Functions & Execution Context
      {
        id: "js-31",
        number: 31,
        title: "What Is a Function",
        sectionTitle: "Functions & Execution Context",
        iconType: "concept",
        passage:
          "A function is a reusable block of code that performs a task, optionally accepts input, and optionally returns output. Functions reduce repetition, name ideas, and divide programs into manageable parts. In JavaScript, functions are objects, so they can be stored in variables, passed around, and returned like any value.",
      },
      {
        id: "js-32",
        number: 32,
        title: "Function Declarations",
        sectionTitle: "Functions & Execution Context",
        iconType: "code",
        passage:
          "A function declaration defines a named reusable block of code using the function keyword. Declarations are fully hoisted, so they can be called before the line where they appear. Functions are first class values: they can be assigned, passed as arguments, returned, and stored in data structures.",
      },
      {
        id: "js-33",
        number: 33,
        title: "Function Expressions",
        sectionTitle: "Functions & Execution Context",
        iconType: "terminal",
        passage:
          "A function expression creates a function as part of a larger expression and may be anonymous or named. Unlike declarations, expressions are not hoisted with their body, so calling one before assignment fails. Immediately invoked function expressions run instantly and create a private scope that avoids polluting globals.",
      },
      {
        id: "js-34",
        number: 34,
        title: "Arrow Functions",
        sectionTitle: "Functions & Execution Context",
        iconType: "code",
        passage:
          "Arrow functions offer concise syntax and do not have their own this, arguments object, or prototype. They capture this lexically from the surrounding scope, making them ideal for callbacks, but unsuitable as object methods or constructors where dynamic this binding is required.",
      },
      {
        id: "js-35",
        number: 35,
        title: "Parameters and Arguments",
        sectionTitle: "Functions & Execution Context",
        iconType: "code",
        passage:
          "Parameters are names listed in a function definition, while arguments are the actual values supplied when calling it. Missing arguments become undefined and extra arguments are ignored unless collected. Primitive arguments are passed by value, whereas object arguments pass a copy of the reference, so mutations are visible to callers.",
      },
      {
        id: "js-36",
        number: 36,
        title: "Return Values",
        sectionTitle: "Functions & Execution Context",
        iconType: "code",
        passage:
          "The return statement ends a function and sends a value back to the caller. A function without return gives back undefined. Only one value can be returned, so functions wanting more return an array or object. Code placed after a return statement never runs.",
      },
      {
        id: "js-37",
        number: 37,
        title: "Default and Rest Parameters",
        sectionTitle: "Functions & Execution Context",
        iconType: "concept",
        passage:
          "Default parameters supply values when an argument is undefined, evaluated at call time. Rest parameters collect remaining arguments into a real array, replacing the older array like arguments object. Together with destructured parameters they make function signatures flexible, self documenting, and resilient to missing input.",
      },
      {
        id: "js-38",
        number: 38,
        title: "Global Execution Context",
        sectionTitle: "Functions & Execution Context",
        iconType: "terminal",
        passage:
          "When a script starts, the engine creates the global execution context. It sets up the global object, which is window in browsers, binds this to it, and prepares variable and function memory. This single context stays at the bottom of the call stack until the program ends.",
      },
      {
        id: "js-39",
        number: 39,
        title: "Function Execution Context",
        sectionTitle: "Functions & Execution Context",
        iconType: "terminal",
        passage:
          "Every function call creates a new function execution context with its own variable environment, reference to the outer environment, and this binding. The context is pushed onto the call stack when the call begins and removed when the function returns, so each call has independent local variables.",
      },
      {
        id: "js-40",
        number: 40,
        title: "Creation Phase",
        sectionTitle: "Functions & Execution Context",
        iconType: "terminal",
        passage:
          "Before executing JavaScript code line by line, the V8 engine allocates memory space for variable identifiers and function declarations. This compiler phase sets up the global execution context, assigns undefined to var declarations, and registers function bindings in memory.",
      },
      {
        id: "js-41",
        number: 41,
        title: "Execution Phase",
        sectionTitle: "Functions & Execution Context",
        iconType: "terminal",
        passage:
          "During the execution phase the engine runs code line by line, assigning real values to variables, evaluating expressions, and calling functions, each of which creates a new context with its own creation and execution phases. Variables prepared during creation now receive the values written in the source.",
      },
      {
        id: "js-42",
        number: 42,
        title: "Hoisting",
        sectionTitle: "Functions & Execution Context",
        iconType: "code",
        passage:
          "Hoisting is JavaScript compiler behavior where variable and function declarations are registered into memory during creation phase. While var declarations initialize with undefined, let and const remain uninitialized inside the temporal dead zone until evaluation reaches lexical declaration lines.",
      },
      {
        id: "js-43",
        number: 43,
        title: "Scope: Global, Function, Block",
        sectionTitle: "Functions & Execution Context",
        iconType: "tree",
        passage:
          "Scope determines where variables are accessible. Global scope variables are visible everywhere, function scope confines variables declared inside a function, and block scope, created by curly braces for let and const, limits variables to if statements and loops. Inner scopes see outer variables, never the reverse.",
      },
      {
        id: "js-44",
        number: 44,
        title: "Lexical Environment",
        sectionTitle: "Functions & Execution Context",
        iconType: "concept",
        passage:
          "A lexical environment is a concrete runtime specification structure holding identifier variable mappings. It consists of an environment record binding declared names and a reference to an outer parent environment determined strictly by the source code physical placement during authoring.",
      },
      {
        id: "js-45",
        number: 45,
        title: "Scope Chain",
        sectionTitle: "Functions & Execution Context",
        iconType: "network",
        passage:
          "When resolving an identifier, the JavaScript runtime searches the current lexical environment record first. If unresolved, it traverses parent pointers along the scope chain until reaching the global environment, throwing a reference error if the symbol cannot be discovered anywhere.",
      },
      // Section 5: Call Stack & Closures
      {
        id: "js-46",
        number: 46,
        title: "Call Stack",
        sectionTitle: "Call Stack & Closures",
        iconType: "code",
        passage:
          "The call stack is a single threaded LIFO data structure that records function execution positions. Pushing stack frames manages nested function invocations synchronously, while popping frames returns control to parent callers until the stack clears entirely without frame overflows.",
      },
      {
        id: "js-47",
        number: 47,
        title: "Stack Frames",
        sectionTitle: "Call Stack & Closures",
        iconType: "cpu",
        passage:
          "A stack frame is one entry on the call stack created for each function call. It holds the arguments, local variables, return address, and a reference to the surrounding scope. Infinite recursion exhausts stack space and triggers a range error reporting that the maximum call stack size was exceeded.",
      },
      {
        id: "js-48",
        number: 48,
        title: "Function Invocation Flow",
        sectionTitle: "Call Stack & Closures",
        iconType: "network",
        passage:
          "Tracing invocation flow shows how nested calls execute. Calling a function pushes a frame, calling another pushes a second frame above it, and each return pops the top frame and resumes the caller exactly where it paused. This model explains execution order, recursion, and stack traces in error messages.",
      },
      {
        id: "js-49",
        number: 49,
        title: "Closures",
        sectionTitle: "Call Stack & Closures",
        iconType: "concept",
        passage:
          "A closure is the permanent bundling of a function with references to its surrounding lexical environment. Closures grant inner functions persistent access to outer scopes even after parent execution contexts have finished executing and popped completely off the runtime call stack.",
      },
      {
        id: "js-50",
        number: 50,
        title: "Closures with Memory Reference",
        sectionTitle: "Call Stack & Closures",
        iconType: "cpu",
        passage:
          "A closure keeps the variables it uses alive on the heap rather than the stack. When an outer function returns, its frame is popped, but variables referenced by an inner function are retained in the environment. The garbage collector frees them only after the closure itself becomes unreachable.",
      },
      {
        id: "js-51",
        number: 51,
        title: "Practical Use Cases of Closures",
        sectionTitle: "Call Stack & Closures",
        iconType: "concept",
        passage:
          "Closures enable private state, function factories, counters, memoization, partial application, and event handlers that remember their context. The module pattern uses a closure to expose public methods while hiding internal data. A classic pitfall is var in loops, where every callback shares one variable.",
      },
      // Section 6: Data Types Deep Dive
      {
        id: "js-52",
        number: 52,
        title: "Strings",
        sectionTitle: "Data Types Deep Dive",
        iconType: "code",
        passage:
          "Strings are immutable sequences of UTF sixteen code units. Methods such as slice, split, includes, and replace never modify the original, instead returning new strings. Template literals use backticks to embed expressions and span multiple lines, replacing clumsy concatenation with readable interpolation.",
      },
      {
        id: "js-53",
        number: 53,
        title: "Arrays",
        sectionTitle: "Data Types Deep Dive",
        iconType: "code",
        passage:
          "Arrays are ordered, zero indexed objects with a dynamic length property. They store any mix of values and offer methods like push, pop, shift, unshift, slice, and splice. Because arrays are objects, the typeof operator reports object, and Array.isArray is the reliable test.",
      },
      {
        id: "js-54",
        number: 54,
        title: "Higher-Order Functions",
        sectionTitle: "Data Types Deep Dive",
        iconType: "network",
        passage:
          "A higher order function accepts functions as arguments, returns a function, or both. Array methods like map, filter, and reduce are common examples. This pattern separates what to do from how to iterate, enabling abstraction, reuse, and expressive declarative code.",
      },
      {
        id: "js-55",
        number: 55,
        title: "Array Methods: map, filter, reduce",
        sectionTitle: "Data Types Deep Dive",
        iconType: "terminal",
        passage:
          "Map transforms every element into a new array, filter keeps elements passing a test, and reduce folds an array into a single accumulated value. Each returns a result without mutating the source, and chaining them builds declarative data pipelines that replace manual loops and temporary variables.",
      },
      {
        id: "js-56",
        number: 56,
        title: "Array Iteration Techniques",
        sectionTitle: "Data Types Deep Dive",
        iconType: "terminal",
        passage:
          "Arrays can be traversed with for loops, for of, and forEach, which runs a callback per element without returning anything. Methods like some, every, find, and findIndex stop early, and entries gives index and value pairs. Choose the technique that balances readability, early exit, and whether a new array is needed.",
      },
      {
        id: "js-57",
        number: 57,
        title: "Objects: The Basics",
        sectionTitle: "Data Types Deep Dive",
        iconType: "concept",
        passage:
          "Objects are collections of key and value pairs created with curly braces. Properties are accessed with dot or bracket notation, and can be added, changed, or removed at runtime. Shorthand properties, computed keys, and concise method syntax make modern object literals compact and expressive.",
      },
      {
        id: "js-58",
        number: 58,
        title: "Date and Time",
        sectionTitle: "Data Types Deep Dive",
        iconType: "cpu",
        passage:
          "The Date object represents a moment as milliseconds since the Unix epoch and handles local time and UTC, with notorious quirks such as zero based months. The newer Temporal API fixes these problems and ships in Chrome and Firefox, while Intl formats dates for any locale.",
      },
      // Section 7: Objects in JavaScript
      {
        id: "js-59",
        number: 59,
        title: "Object Properties and Methods",
        sectionTitle: "Objects in JavaScript",
        iconType: "concept",
        passage:
          "Properties are named values on an object, and methods are properties holding functions. Properties can be read, added, changed, and deleted at runtime, tested with the in operator or Object.hasOwn, and listed with Object.keys, values, and entries. Inside a method, this refers to the object that called it.",
      },
      {
        id: "js-60",
        number: 60,
        title: "Object References and Copying",
        sectionTitle: "Objects in JavaScript",
        iconType: "tree",
        passage:
          "Objects are stored by reference, so assigning one to another variable creates an alias, not a copy. Spread syntax and Object.assign make shallow copies, leaving nested objects shared. The structuredClone function creates deep copies, handling nested data, dates, maps, and sets, but not functions.",
      },
      {
        id: "js-61",
        number: 61,
        title: "Optional Chaining",
        sectionTitle: "Objects in JavaScript",
        iconType: "concept",
        passage:
          "The optional chaining operator stops evaluation and returns undefined when it meets null or undefined, avoiding long defensive checks on deeply nested properties and method calls. Combined with nullish coalescing, it gives concise, safe access with sensible defaults that preserve valid falsy values.",
      },
      {
        id: "js-62",
        number: 62,
        title: "JSON",
        sectionTitle: "Objects in JavaScript",
        iconType: "terminal",
        passage:
          "JSON is a text format for structured data derived from JavaScript object syntax. JSON.stringify serializes values, omitting functions and undefined, while JSON.parse reconstructs them and throws on invalid input. Reviver and replacer functions customize conversion, and dates become strings that must be revived manually.",
      },
      {
        id: "js-63",
        number: 63,
        title: "Symbol Data Type",
        sectionTitle: "Objects in JavaScript",
        iconType: "cpu",
        passage:
          "A symbol is a guaranteed unique primitive created by calling Symbol, optionally with a description. Symbols serve as collision free property keys that stay hidden from normal enumeration and JSON. Well known symbols such as Symbol.iterator let objects customize built in language behavior.",
      },
      {
        id: "js-64",
        number: 64,
        title: "Property Descriptors and Immutability",
        sectionTitle: "Objects in JavaScript",
        iconType: "concept",
        passage:
          "Every property has a descriptor with writable, enumerable, and configurable flags, set with Object.defineProperty. Object.freeze makes an object shallowly immutable, Object.seal blocks adding or removing properties, and deep freezing requires recursion. Immutability prevents accidental mutation and simplifies state tracking.",
      },
      // Section 8: Modern JavaScript (ES6+)
      {
        id: "js-65",
        number: 65,
        title: "Template Literals",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "code",
        passage:
          "Template literals use backticks instead of quotes and embed any expression inside a dollar sign and curly braces placeholder. They support multi line strings without escape characters, and tagged templates pass the string parts and values to a function for custom processing such as sanitizing or styling.",
      },
      {
        id: "js-66",
        number: 66,
        title: "Destructuring",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "tree",
        passage:
          "Destructuring unpacks values from arrays or properties from objects into distinct variables using a pattern on the left side of an assignment. It supports renaming, default values, nested patterns, and skipping elements, reducing repetitive property access and clarifying which fields a function actually uses.",
      },
      {
        id: "js-67",
        number: 67,
        title: "Spread and Rest Operator",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "network",
        passage:
          "The three dot syntax spreads an iterable or object into individual elements, enabling shallow copies, merging, and passing array items as arguments. In parameter lists and destructuring it works as rest, gathering leftovers. Both copy only one level deep, so nested objects remain shared references.",
      },
      {
        id: "js-68",
        number: 68,
        title: "Default Parameters",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "code",
        passage:
          "Default parameters give arguments fallback values used only when the argument is undefined, not for null or other falsy values. Defaults are evaluated at call time, can reference earlier parameters, and may call functions, removing manual checks at the start of function bodies.",
      },
      {
        id: "js-69",
        number: 69,
        title: "Modules: import and export",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "tree",
        passage:
          "ES modules split code into files that export and import named or default bindings. Modules run in strict mode with their own scope, are evaluated once and cached, and use live bindings. Static import statements let tools perform tree shaking, while dynamic import loads code lazily and returns a promise.",
      },
      {
        id: "js-70",
        number: 70,
        title: "Maps and Sets",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "cpu",
        passage:
          "A Map stores key and value pairs where keys may be any type and insertion order is preserved. A Set stores unique values and removes duplicates automatically. Both provide fast lookup, a size property, and iteration, making them better suited than plain objects for dynamic collections.",
      },
      {
        id: "js-71",
        number: 71,
        title: "WeakMap and WeakSet",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "cpu",
        passage:
          "WeakMap and WeakSet hold their keys or values weakly, so entries disappear when no other references to the object remain. Keys must be objects, and neither collection is iterable or has a size. They suit private data and caches attached to objects without causing memory leaks.",
      },
      {
        id: "js-72",
        number: 72,
        title: "Iterators and Iterables",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "network",
        passage:
          "An iterable implements a method keyed by Symbol.iterator that returns an iterator, an object whose next method yields results with value and done fields. This protocol powers for of loops, spread syntax, destructuring, and Array.from across arrays, strings, maps, sets, and custom collections.",
      },
      {
        id: "js-73",
        number: 73,
        title: "Generators",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "code",
        passage:
          "A generator function, declared with an asterisk, returns an iterator that can pause at each yield and resume later while preserving local state. Generators enable lazy sequences, infinite streams, and custom iteration, and they inspired the coroutine style later formalized by async and await.",
      },
      {
        id: "js-74",
        number: 74,
        title: "Proxy and Reflect",
        sectionTitle: "Modern JavaScript (ES6+)",
        iconType: "cpu",
        passage:
          "A Proxy wraps an object and intercepts fundamental operations such as property reads, writes, deletion, and function calls through handler traps. The Reflect object offers matching default behaviors. Together they power validation, logging, change tracking, and the reactivity systems used by modern frameworks.",
      },
      // Section 9: Object-Oriented JavaScript
      {
        id: "js-75",
        number: 75,
        title: "Introduction to OOP",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "concept",
        passage:
          "Object oriented programming organizes software around objects that combine data and behavior. Its core ideas are encapsulation, abstraction, inheritance, and polymorphism. JavaScript supports this style with prototypes and classes, while also allowing functional approaches, so developers can mix paradigms freely.",
      },
      {
        id: "js-76",
        number: 76,
        title: "Classes and Objects",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "code",
        passage:
          "Class syntax, introduced in ES2015, is cleaner sugar over prototype based inheritance. It provides a constructor method, instance methods placed on the prototype, static members on the class itself, and getters and setters. Classes are not hoisted like functions and always execute in strict mode.",
      },
      {
        id: "js-77",
        number: 77,
        title: "Constructors",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "code",
        passage:
          "A constructor function is an ordinary function invoked with the new keyword. The engine creates an empty object, links its prototype to the constructor prototype property, binds this to the object, runs the body, and returns the object automatically unless another object is explicitly returned.",
      },
      {
        id: "js-78",
        number: 78,
        title: "The this Keyword: Basics",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "concept",
        passage:
          "In a method call, this refers to the object before the dot, and in a constructor it refers to the new object. Outside any object, this is the global object, or undefined in strict mode. Detaching a method from its object loses this, a common source of bugs.",
      },
      {
        id: "js-79",
        number: 79,
        title: "Prototypal Inheritance",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "tree",
        passage:
          "JavaScript objects inherit properties directly from prototype linkages forming an internal prototype chain. When accessing a property missing on an instance, the runtime climbs the prototype delegating lookups upward until reaching Object.prototype before finally terminating at null.",
      },
      {
        id: "js-80",
        number: 80,
        title: "Class Inheritance",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "tree",
        passage:
          "The extends keyword links a subclass prototype to a parent class, and super calls the parent constructor or methods. A subclass constructor must call super before using this. Method overriding lets children replace inherited behavior while still reaching the parent version through super.",
      },
      {
        id: "js-81",
        number: 81,
        title: "Encapsulation and Private Fields",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "concept",
        passage:
          "Encapsulation bundles data with the methods that operate on it and hides internal details. Fields prefixed with a hash symbol are truly private, enforced by the engine and inaccessible outside the class body. Getters and setters control access, validating changes without exposing the underlying storage.",
      },
      {
        id: "js-82",
        number: 82,
        title: "Polymorphism",
        sectionTitle: "Object-Oriented JavaScript",
        iconType: "network",
        passage:
          "Polymorphism lets different objects respond to the same method call in their own way. A subclass overrides a parent method, and code calling it works with any object that provides it. JavaScript also supports duck typing, where the capabilities of an object matter more than its class.",
      },
      // Section 10: Asynchronous JavaScript
      {
        id: "js-83",
        number: 83,
        title: "Synchronous vs Asynchronous Execution",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "network",
        passage:
          "Synchronous code runs one statement at a time, each blocking the next until it finishes. Asynchronous code starts a long operation like a network request and continues running other work, handling the result later. Because JavaScript has one main thread, asynchronous design keeps pages responsive.",
      },
      {
        id: "js-84",
        number: 84,
        title: "setTimeout and setInterval",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "terminal",
        passage:
          "The functions setTimeout and setInterval schedule callbacks after a minimum delay, not a guaranteed time. The first runs once and the second repeats until cleared with clearTimeout or clearInterval. A callback must wait for the call stack to clear, so long synchronous work delays execution noticeably.",
      },
      {
        id: "js-85",
        number: 85,
        title: "Callbacks",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "code",
        passage:
          "A callback is a function passed to another function to be run later, once an operation completes. Callbacks power events, timers, and array methods. Node style callbacks put an error as the first argument, so every callback must check for failure before using results.",
      },
      {
        id: "js-86",
        number: 86,
        title: "Callback Hell",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "terminal",
        passage:
          "Callback hell appears when asynchronous steps depend on each other and are nested inside one another, forming a sideways pyramid of indented functions. Error handling must be repeated at every level, and logic becomes hard to read, test, and change. Promises and async await flatten this structure.",
      },
      {
        id: "js-87",
        number: 87,
        title: "Promises",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "code",
        passage:
          "A promise represents the eventual completion or failure of an asynchronous operation and its resulting value. Promises exist in pending, fulfilled, or rejected states, chaining immutable transformation callbacks through then and catch handlers processed within the microtask queue.",
      },
      {
        id: "js-88",
        number: 88,
        title: "Promise Chaining",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "network",
        passage:
          "Each then call returns a new promise, so handlers can be chained in sequence. A value returned from one handler becomes the input of the next, and a returned promise is awaited first. A single catch at the end handles errors from any earlier step, while finally runs cleanup either way.",
      },
      {
        id: "js-89",
        number: 89,
        title: "Promise Combinators",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "network",
        passage:
          "Promise.all resolves when every promise fulfills and rejects on the first failure. Promise.allSettled waits for all outcomes regardless of success, Promise.race settles with the first promise to finish, and Promise.any fulfills with the first success. Choosing correctly controls parallelism and error behavior.",
      },
      {
        id: "js-90",
        number: 90,
        title: "Async and Await",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "code",
        passage:
          "Async and await are syntax built on promises. An async function always returns a promise, and await pauses that function until a promise settles while the call stack stays free for other work. This lets asynchronous logic read like synchronous code, with try and catch handling rejections.",
      },
      {
        id: "js-91",
        number: 91,
        title: "Error Handling with try and catch",
        sectionTitle: "Asynchronous JavaScript",
        iconType: "terminal",
        passage:
          "In async functions, wrapping await expressions in try and catch handles rejected promises like synchronous errors, while finally performs cleanup. Without it, a rejection becomes an unhandled promise rejection. Catching close to where recovery is possible, and rethrowing otherwise, keeps failures visible and meaningful.",
      },
      // Section 11: Event Loop & Async Internals
      {
        id: "js-92",
        number: 92,
        title: "JavaScript Single Thread Model",
        sectionTitle: "Event Loop & Async Internals",
        iconType: "cpu",
        passage:
          "JavaScript runs your code on a single main thread with one call stack, so only one piece of code executes at a time. A long running loop blocks everything, including clicks and rendering. Concurrency comes from the host environment doing work in the background and queueing callbacks for later.",
      },
      {
        id: "js-93",
        number: 93,
        title: "Web APIs",
        sectionTitle: "Event Loop & Async Internals",
        iconType: "network",
        passage:
          "Browser Web APIs such as timers, fetch, DOM events, and geolocation are not part of the JavaScript engine. They are provided by the browser, run work outside the call stack, and place callbacks into queues when finished. Node.js offers similar capabilities through its own libuv powered APIs.",
      },
      {
        id: "js-94",
        number: 94,
        title: "Callback Queue",
        sectionTitle: "Event Loop & Async Internals",
        iconType: "terminal",
        passage:
          "The callback queue, also called the task queue or macrotask queue, holds completed callbacks from timers, user events, and network operations. Callbacks wait there in first in first out order until the call stack is empty and the event loop moves the oldest task onto the stack.",
      },
      {
        id: "js-95",
        number: 95,
        title: "Microtask Queue",
        sectionTitle: "Event Loop & Async Internals",
        iconType: "terminal",
        passage:
          "The microtask queue holds high-priority callbacks scheduled by promises, MutationObserver, and queueMicrotask. The event loop processes every queued microtask to exhaustion immediately after stack frame completion before rendering frames or dispatching regular macrotasks like timers and event handlers.",
      },
      {
        id: "js-96",
        number: 96,
        title: "Event Loop",
        sectionTitle: "Event Loop & Async Internals",
        iconType: "network",
        passage:
          "The event loop continuously orchestrates asynchronous execution between the call stack, Web APIs, and callback queues. When the stack empties, the loop dequeues waiting callbacks, enabling non-blocking input and output concurrency across a single operating system execution thread.",
      },
      {
        id: "js-97",
        number: 97,
        title: "Microtask vs Macrotask",
        sectionTitle: "Event Loop & Async Internals",
        iconType: "concept",
        passage:
          "Microtasks come from promise handlers, queueMicrotask, and MutationObserver, while macrotasks come from timers, events, and input output. After each macrotask the engine drains all microtasks before the next macrotask or render. A resolved promise handler therefore always runs before a timeout of zero.",
      },
      {
        id: "js-98",
        number: 98,
        title: "Execution Order Deep Dive",
        sectionTitle: "Event Loop & Async Internals",
        iconType: "tree",
        passage:
          "To predict output order, run all synchronous code first, then drain the microtask queue, then take one macrotask, drain microtasks again, and repeat. Promise callbacks beat timers, nested timers queue after existing tasks, and await continues in a microtask after the awaited promise settles.",
      },
      // Section 12: DOM Manipulation
      {
        id: "js-99",
        number: 99,
        title: "DOM Introduction",
        sectionTitle: "DOM Manipulation",
        iconType: "tree",
        passage:
          "The Document Object Model represents a page as a tree of node objects that scripts can read and change. Elements, text, and attributes are all nodes, and the document object is the entry point. Browsers expose the DOM through Web APIs, not through the JavaScript language itself.",
      },
      {
        id: "js-100",
        number: 100,
        title: "DOM Tree",
        sectionTitle: "DOM Manipulation",
        iconType: "tree",
        passage:
          "The DOM tree has the document at its root, with the html element below it, then head and body, branching into nested elements. Each node knows its parent, children, and siblings, exposed through properties like parentNode, children, and nextElementSibling, allowing scripts to navigate any structure.",
      },
      {
        id: "js-101",
        number: 101,
        title: "Selecting Elements",
        sectionTitle: "DOM Manipulation",
        iconType: "code",
        passage:
          "Methods like querySelector and querySelectorAll find elements using CSS selectors, while getElementById is a fast direct lookup. The querySelectorAll method returns a static list of every match, and getElementsByClassName returns a live collection that updates as the page changes.",
      },
      {
        id: "js-102",
        number: 102,
        title: "Updating Content",
        sectionTitle: "DOM Manipulation",
        iconType: "code",
        passage:
          "Scripts change content with textContent for plain text and innerHTML for markup. Using textContent for untrusted input prevents cross site scripting. Attributes, classes, and styles are updated with setAttribute, classList, and the style property, and changes show immediately in the page.",
      },
      {
        id: "js-103",
        number: 103,
        title: "Adding and Removing Elements",
        sectionTitle: "DOM Manipulation",
        iconType: "code",
        passage:
          "New elements are made with createElement, filled with content, and attached using append, prepend, or insertBefore. The remove method deletes an element, and cloneNode copies one. Building several nodes inside a document fragment before inserting them once reduces reflow and repaint work.",
      },
      {
        id: "js-104",
        number: 104,
        title: "Reflow and Repaint",
        sectionTitle: "DOM Manipulation",
        iconType: "cpu",
        passage:
          "Changing geometry such as width or position forces the browser to recalculate layout, called reflow, then repaint pixels. Reading layout values after writing them forces synchronous recalculation. Batching reads and writes, using transforms, and scheduling work with requestAnimationFrame keep animations smooth near sixty frames per second.",
      },
      {
        id: "js-105",
        number: 105,
        title: "Web Storage",
        sectionTitle: "DOM Manipulation",
        iconType: "cpu",
        passage:
          "Browsers provide localStorage, which persists across sessions, and sessionStorage, which lasts until the tab closes. Both store only strings, hold about five megabytes per origin, and operate synchronously, so large data blocks the main thread. IndexedDB suits larger asynchronous structured storage.",
      },
      // Section 13: Event Handling
      {
        id: "js-106",
        number: 106,
        title: "Browser Events",
        sectionTitle: "Event Handling",
        iconType: "network",
        passage:
          "Browser events signal that something happened, such as a click, key press, form submission, scroll, or page load. Each event creates an event object describing the type, target, and details like coordinates or key codes. Scripts respond to events instead of constantly checking, making interfaces interactive.",
      },
      {
        id: "js-107",
        number: 107,
        title: "Event Listeners",
        sectionTitle: "Event Handling",
        iconType: "code",
        passage:
          "The addEventListener method attaches a handler for a chosen event type to an element, and several handlers may coexist. Removing a listener needs the same function reference passed to removeEventListener. Options like once and passive control behavior, and arrow functions or named functions can serve as handlers.",
      },
      {
        id: "js-108",
        number: 108,
        title: "Event Bubbling and Capturing",
        sectionTitle: "Event Handling",
        iconType: "network",
        passage:
          "When an event fires, it travels in three phases: capturing down from the window to the target, the target phase itself, and bubbling back up through ancestors. Listeners added with addEventListener run in the bubbling phase by default, and stopPropagation halts further travel.",
      },
      {
        id: "js-109",
        number: 109,
        title: "Event Delegation",
        sectionTitle: "Event Handling",
        iconType: "tree",
        passage:
          "Event delegation attaches a single listener to a common ancestor instead of many listeners on children. Because events bubble, the handler inspects the event target to decide what was clicked. This saves memory and automatically works for elements added to the page later.",
      },
      {
        id: "js-110",
        number: 110,
        title: "Prevent Default",
        sectionTitle: "Event Handling",
        iconType: "terminal",
        passage:
          "The preventDefault method cancels the browser built in action of an event, such as following a link, submitting a form, or opening a context menu. The event still propagates to ancestors. This lets scripts validate forms or handle navigation themselves, though passive listeners are not allowed to call it.",
      },
      {
        id: "js-111",
        number: 111,
        title: "Stop Propagation",
        sectionTitle: "Event Handling",
        iconType: "terminal",
        passage:
          "The stopPropagation method prevents an event from continuing to other elements in the capturing or bubbling path, while stopImmediatePropagation also blocks remaining listeners on the same element. Overusing them breaks analytics and delegation, so prefer designs that avoid needing them.",
      },
      // Section 14: Network Requests & Advanced Concepts
      {
        id: "js-112",
        number: 112,
        title: "HTTP Basics",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "network",
        passage:
          "HTTP is the request and response protocol of the web. A client sends a method such as GET, POST, PUT, or DELETE, a URL, headers, and optionally a body. The server answers with a status code, headers, and content. Codes starting with two mean success, four client errors, and five server errors.",
      },
      {
        id: "js-113",
        number: 113,
        title: "Fetch API",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "network",
        passage:
          "The fetch function makes network requests and returns a promise resolving to a response object. It rejects only on network failure, not on HTTP error statuses, so code must check the ok property. Body readers like json and text are themselves asynchronous and return promises.",
      },
      {
        id: "js-114",
        number: 114,
        title: "Handling API Responses",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "code",
        passage:
          "A response object exposes status, ok, headers, and body readers like json, text, and blob. Always check the ok property before parsing, because fetch resolves for error statuses. Awaiting json can fail on invalid bodies, so validate the shape of received data before trusting it.",
      },
      {
        id: "js-115",
        number: 115,
        title: "Error Handling in Requests",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "terminal",
        passage:
          "Request failures include network errors, timeouts, error status codes, and malformed bodies. Wrap fetch in try and catch, check response ok, and throw meaningful errors. Timeouts and cancellation use AbortController, retries with growing delays help with temporary failures, and users should always see a clear message.",
      },
      {
        id: "js-116",
        number: 116,
        title: "CORS: Cross-Origin Requests",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "network",
        passage:
          "Browsers enforce the same origin policy, blocking scripts from reading responses from a different origin. Cross origin resource sharing relaxes this when the server sends headers like Access-Control-Allow-Origin. Non simple requests trigger a preflight options request first. CORS is enforced by browsers, not by servers or tools like curl.",
      },
      {
        id: "js-117",
        number: 117,
        title: "Deep Dive into this",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "concept",
        passage:
          "The value of this depends on how a function is called, not where it is written. A plain call gives undefined in strict mode, a method call gives the object before the dot, the new keyword gives a fresh object, and arrow functions inherit this from their enclosing scope.",
      },
      {
        id: "js-118",
        number: 118,
        title: "call, apply, and bind",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "terminal",
        passage:
          "Call and apply invoke a function immediately with an explicitly chosen this value, passing arguments individually or as an array. Bind returns a new function permanently attached to a chosen this and optional preset arguments, which is useful for callbacks that would otherwise lose their context.",
      },
      {
        id: "js-119",
        number: 119,
        title: "Error Handling Basics",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "terminal",
        passage:
          "Runtime problems create error objects carrying a message and stack trace. Throw raises an error, and try, catch, and finally structure recovery, where finally always runs for cleanup. Built in types include TypeError, ReferenceError, SyntaxError, and RangeError, helping handlers distinguish failures by cause.",
      },
      {
        id: "js-120",
        number: 120,
        title: "Advanced Error Handling",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "terminal",
        passage:
          "Advanced error handling uses finally for cleanup, rethrows errors it cannot handle, and distinguishes failures by type using instanceof. Global handlers catch stray problems, with window error and unhandledrejection events in browsers. Logging with context and stack traces helps diagnose production failures.",
      },
      {
        id: "js-121",
        number: 121,
        title: "Custom Errors",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "tree",
        passage:
          "Custom errors extend the built in Error class so they carry domain specific names, codes, and data while keeping stack traces. Checking with instanceof lets handlers respond differently to validation failures, network problems, or permission issues, and the cause option preserves the original underlying error.",
      },
      {
        id: "js-122",
        number: 122,
        title: "Introduction to Garbage Collection",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "terminal",
        passage:
          "Modern JavaScript engines utilize generational mark and sweep algorithms to reclaim unused heap memory. The collector begins at root references, traverses reachable pointer graphs, and sweeps unreachable allocations into free memory lists to prevent memory fragmentation and fatal leaks.",
      },
      {
        id: "js-123",
        number: 123,
        title: "High-Level V8 Optimization",
        sectionTitle: "Network Requests & Advanced Concepts",
        iconType: "cpu",
        passage:
          "V8 optimizes by starting with the Ignition interpreter, profiling hot functions, and recompiling them with the TurboFan optimizing compiler using type feedback. Stable object shapes, consistent types, and avoiding deleted properties keep optimized code valid, while deoptimization discards it when assumptions fail.",
      },
      // Section 15: Bonus: V8 Deep Dive
      {
        id: "js-124",
        number: 124,
        title: "Parsing and the AST",
        sectionTitle: "Bonus: V8 Deep Dive",
        iconType: "tree",
        passage:
          "V8 first scans source text into tokens, then parses them into an abstract syntax tree describing program structure. Lazy parsing preparses functions that are not yet called to save startup time, while syntax errors are reported before any code runs.",
      },
      {
        id: "js-125",
        number: 125,
        title: "Ignition Interpreter",
        sectionTitle: "Bonus: V8 Deep Dive",
        iconType: "terminal",
        passage:
          "Ignition is the V8 interpreter that converts the syntax tree into compact bytecode and executes it immediately. Starting with bytecode gives fast startup and low memory use, while the interpreter also collects type feedback about how functions are used, guiding later optimization.",
      },
      {
        id: "js-126",
        number: 126,
        title: "TurboFan Compiler",
        sectionTitle: "Bonus: V8 Deep Dive",
        iconType: "cpu",
        passage:
          "TurboFan is the V8 optimizing just in time compiler. It takes hot functions executed frequently, combines bytecode with collected type feedback, and generates highly optimized machine code under assumptions about types. Speculative optimization makes typical code far faster than interpretation alone.",
      },
      {
        id: "js-127",
        number: 127,
        title: "Hidden Classes",
        sectionTitle: "Bonus: V8 Deep Dive",
        iconType: "concept",
        passage:
          "V8 assigns each object a hidden class, also called a shape or map, that describes its property layout. Objects created with properties added in the same order share a hidden class, letting the engine access fields by fixed offsets rather than slow dictionary lookups.",
      },
      {
        id: "js-128",
        number: 128,
        title: "Inline Caching",
        sectionTitle: "Bonus: V8 Deep Dive",
        iconType: "cpu",
        passage:
          "Inline caching remembers the hidden class seen at a property access site and the resulting memory offset. Monomorphic sites that always see one shape run fastest, polymorphic sites see a few, and megamorphic sites see many and fall back to slower generic lookups.",
      },
      {
        id: "js-129",
        number: 129,
        title: "Deoptimization",
        sectionTitle: "Bonus: V8 Deep Dive",
        iconType: "terminal",
        passage:
          "When assumptions baked into optimized machine code fail, such as a function suddenly receiving a different type, V8 discards the optimized code and falls back to bytecode in a process called deoptimization. Keeping types consistent and object shapes stable avoids repeated and costly optimization cycles.",
      },
      // Section 16: Bonus: Advanced Patterns
      {
        id: "js-130",
        number: 130,
        title: "Strict Mode",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "concept",
        passage:
          "Strict mode, enabled with a directive string at the top of a script or function, converts silent mistakes into errors. It forbids undeclared variables, duplicate parameters, and deleting plain variables, and makes this undefined in plain function calls. Modules and classes are strict automatically.",
      },
      {
        id: "js-131",
        number: 131,
        title: "Regular Expressions",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "code",
        passage:
          "A regular expression describes a text pattern using literals, character classes, quantifiers, anchors, and groups. Flags such as g, i, and m change matching behavior. Methods like test, match, matchAll, and replace search strings, while named capture groups and lookaheads support precise extraction.",
      },
      {
        id: "js-132",
        number: 132,
        title: "Pure Functions",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "concept",
        passage:
          "A pure function always returns the same output for the same input and causes no side effects such as mutating arguments, writing to globals, or performing input and output. Purity makes code predictable, easy to test, safe to cache, and simpler to reason about in concurrent flows.",
      },
      {
        id: "js-133",
        number: 133,
        title: "Currying and Composition",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "network",
        passage:
          "Currying transforms a function of many arguments into a chain of functions each taking one argument, while composition combines small functions so the output of one feeds the next. Both rely on closures and encourage building complex behavior from simple, reusable, testable pieces.",
      },
      {
        id: "js-134",
        number: 134,
        title: "Memoization",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "cpu",
        passage:
          "Memoization caches the result of a pure function keyed by its arguments, so repeated calls return stored values instead of recomputing. A closure holds the cache, often a Map. It trades memory for speed, and it only works safely when functions have no side effects.",
      },
      {
        id: "js-135",
        number: 135,
        title: "Debounce and Throttle",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "terminal",
        passage:
          "Debouncing delays a function until a quiet period passes after the last call, ideal for search boxes and resize handlers. Throttling guarantees a function runs at most once per interval, suited to scrolling. Both use timers and closures to limit expensive work from rapid events.",
      },
      {
        id: "js-136",
        number: 136,
        title: "Observer Pattern",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "network",
        passage:
          "The observer pattern lets a subject keep a list of subscribers and notify each when its state changes. It decouples producers from consumers and underlies DOM events, custom event emitters, and reactive stores, with unsubscribe functions essential to avoid leaking memory.",
      },
      {
        id: "js-137",
        number: 137,
        title: "Web Workers",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "cpu",
        passage:
          "Web Workers run scripts on separate threads with their own event loop and memory, keeping heavy computation off the main thread so the interface stays responsive. Workers communicate by message passing with structured cloning, and SharedArrayBuffer with Atomics permits carefully synchronized shared memory.",
      },
      {
        id: "js-138",
        number: 138,
        title: "Memory Leaks",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "concept",
        passage:
          "A memory leak happens when objects stay reachable though no longer needed. Common causes are forgotten timers, detached DOM nodes, unremoved event listeners, growing caches, and accidental globals. Heap snapshots and allocation timelines in developer tools reveal retained objects and the reference paths keeping them alive.",
      },
      {
        id: "js-139",
        number: 139,
        title: "Cancellation with AbortController",
        sectionTitle: "Bonus: Advanced Patterns",
        iconType: "terminal",
        passage:
          "An AbortController creates a signal that can be passed to fetch and other APIs. Calling abort cancels the pending operation and rejects its promise with an abort error. This prevents wasted work and race conditions, such as outdated search results overwriting newer ones.",
      },
      // Section 17: Bonus: Tooling & Ecosystem
      {
        id: "js-140",
        number: 140,
        title: "Node.js",
        sectionTitle: "Bonus: Tooling & Ecosystem",
        iconType: "terminal",
        passage:
          "Node.js is a server side runtime combining V8 with libuv, a library providing the event loop, file system access, networking, and a thread pool for blocking tasks. It supports both CommonJS and ES modules and exposes built in modules such as fs, path, and http.",
      },
      {
        id: "js-141",
        number: 141,
        title: "npm and Packages",
        sectionTitle: "Bonus: Tooling & Ecosystem",
        iconType: "network",
        passage:
          "The npm registry and command line tool install and manage third party packages. The package.json file records dependencies, scripts, and metadata, while lock files pin exact versions for reproducible installs. Semantic versioning communicates whether an update contains fixes, new features, or breaking changes.",
      },
      {
        id: "js-142",
        number: 142,
        title: "Bundlers and Transpilers",
        sectionTitle: "Bonus: Tooling & Ecosystem",
        iconType: "tree",
        passage:
          "Transpilers such as Babel convert modern syntax into versions older environments understand, while bundlers like Vite, webpack, and esbuild combine modules into optimized files. They perform minification, code splitting, and tree shaking to deliver smaller, faster applications to the browser.",
      },
      {
        id: "js-143",
        number: 143,
        title: "Testing",
        sectionTitle: "Bonus: Tooling & Ecosystem",
        iconType: "code",
        passage:
          "Automated tests verify behavior and catch regressions. Unit tests check small functions in isolation, integration tests check modules working together, and end to end tests drive the whole application. Frameworks like Vitest and Jest provide assertions, mocks, and watch modes that make testing a daily habit.",
      },
      {
        id: "js-144",
        number: 144,
        title: "Linting and Formatting",
        sectionTitle: "Bonus: Tooling & Ecosystem",
        iconType: "concept",
        passage:
          "Linters such as ESLint analyze code for bugs and risky patterns without running it, while formatters like Prettier enforce one consistent style automatically. Running both in editors and continuous integration removes style debates from reviews and catches mistakes such as unused variables early.",
      },
      {
        id: "js-145",
        number: 145,
        title: "TypeScript",
        sectionTitle: "Bonus: Tooling & Ecosystem",
        iconType: "code",
        passage:
          "TypeScript is a typed superset of JavaScript that adds static types, interfaces, and generics checked at compile time, then erases them to emit plain JavaScript. Types catch whole classes of bugs, improve editor autocomplete, and document intent, without changing how the code behaves at runtime.",
      },
      // Section 18: Projects
      {
        id: "js-146",
        number: 146,
        title: "Project 1: Interactive Counter",
        sectionTitle: "Projects",
        iconType: "code",
        passage:
          "Project one is an interactive counter. Build a page with a number display and buttons that increase, decrease, and reset it. Store the count in a variable, update the page with textContent, and attach click listeners. This project practices variables, functions, DOM selection, and events.",
      },
      {
        id: "js-147",
        number: 147,
        title: "Project 2: To-Do List",
        sectionTitle: "Projects",
        iconType: "code",
        passage:
          "Project two is a to do list. Users add tasks, mark them complete, and delete them. Keep tasks in an array of objects, render them with DOM methods, use event delegation for buttons, and save everything with localStorage and JSON so the list survives a page refresh.",
      },
      {
        id: "js-148",
        number: 148,
        title: "Project 3: Calculator",
        sectionTitle: "Projects",
        iconType: "terminal",
        passage:
          "Project three is a calculator. Build a keypad that handles digits, decimals, operators, clear, and equals. Track the current value, previous value, and chosen operator in state, write small functions for each operation, and handle edge cases like dividing by zero and repeated operators.",
      },
      {
        id: "js-149",
        number: 149,
        title: "Project 4: Digital Clock and Stopwatch",
        sectionTitle: "Projects",
        iconType: "cpu",
        passage:
          "Project four is a digital clock with a stopwatch. Use the Date object or Temporal to display the current time, and setInterval to refresh it every second. The stopwatch adds start, pause, lap, and reset controls, practicing timers, state, formatting numbers, and clearing intervals.",
      },
      {
        id: "js-150",
        number: 150,
        title: "Project 5: Quiz App",
        sectionTitle: "Projects",
        iconType: "tree",
        passage:
          "Project five is a quiz app. Store questions, choices, and answers in an array of objects, show one question at a time, check selections, track the score, and display a final result. It practices control flow, array methods, object access, DOM updates, and event handling.",
      },
      {
        id: "js-151",
        number: 151,
        title: "Project 6: Weather App",
        sectionTitle: "Projects",
        iconType: "network",
        passage:
          "Project six is a weather app. Let users search for a city, call a public weather API with fetch, and show temperature and conditions. Use async and await, check response status, handle network failures with try and catch, display loading and error states, and understand CORS.",
      },
      {
        id: "js-152",
        number: 152,
        title: "Project 7: Typing Speed Test",
        sectionTitle: "Projects",
        iconType: "terminal",
        passage:
          "Project seven is a typing speed test. Show a passage, listen for keyboard input, compare each typed character with the expected one, and highlight mistakes. Start a timer on the first keystroke, then calculate words per minute and accuracy, practicing events, strings, timers, and math.",
      },
      {
        id: "js-153",
        number: 153,
        title: "Project 8: Image Slider",
        sectionTitle: "Projects",
        iconType: "concept",
        passage:
          "Project eight is an image slider. Build next and previous buttons, dot indicators, keyboard arrows, and automatic sliding with a timer that pauses on hover. Use a closure to hold the current index, update classes to move slides, and practice DOM manipulation and cleanup.",
      },
      {
        id: "js-154",
        number: 154,
        title: "Project 9: Expense Tracker",
        sectionTitle: "Projects",
        iconType: "cpu",
        passage:
          "Project nine is an expense tracker. Users record income and expenses with a description, amount, and category. Use classes to model transactions, reduce to calculate balances, filter by category, persist data in localStorage, and render totals and history lists, practicing objects, arrays, and OOP.",
      },
      {
        id: "js-155",
        number: 155,
        title: "Project 10: Movie Search App",
        sectionTitle: "Projects",
        iconType: "network",
        passage:
          "Project ten is a movie search app. Fetch results from a movie API as the user types, using debounce to limit requests and AbortController to cancel stale ones. Render result cards, handle empty and error states, and combine promises, closures, modules, events, and DOM skills.",
      },
    ],
  },
  {
    id: "system-design-software-that-lasts",
    title: "How System Design Builds Software That Lasts",
    subtitle:
      "Scalability, distributed architecture, caching, and fault-tolerant systems",
    coverType: "blueprint",
    lessons: [
      // Section 1: Foundations of Scale (1–6)
      {
        id: "sys-1",
        number: 1,
        title: "Vertical vs Horizontal",
        sectionTitle: "Foundations of Scale",
        iconType: "cpu",
        passage:
          "Scaling systems vertically means adding more CPU cores, RAM, and solid-state storage to a single server instance. Conversely, horizontal scaling expands throughput by distributing concurrent traffic across multiple stateless machine nodes coordinated behind intelligent routing layers.",
      },
      {
        id: "sys-2",
        number: 2,
        title: "Load Balancers",
        sectionTitle: "Foundations of Scale",
        iconType: "network",
        passage:
          "Load balancers distribute incoming client requests across pools of healthy backend application servers using algorithms like round robin or least connections. They terminate TLS connections, execute health checks, and prevent single points of failure across scalable clusters.",
      },
      {
        id: "sys-3",
        number: 3,
        title: "Content Delivery",
        sectionTitle: "Foundations of Scale",
        iconType: "network",
        passage:
          "Content delivery networks cache static media, scripts, and pre-rendered pages across globally distributed edge server points of presence. Serving requests geographically closer to end users drastically reduces network latency, lightens primary origin server loads, and mitigates volumetric DDoS attacks.",
      },
      {
        id: "sys-4",
        number: 4,
        title: "Caching Layers",
        sectionTitle: "Foundations of Scale",
        iconType: "cpu",
        passage:
          "In-memory caching engines like Redis and Memcached store frequently accessed queries and session payloads in RAM with sub-millisecond retrieval speeds. Employing cache-aside or write-through strategies minimizes expensive database read operations, dramatically boosting overall backend throughput.",
      },
      {
        id: "sys-5",
        number: 5,
        title: "Database Indexing",
        sectionTitle: "Foundations of Scale",
        iconType: "tree",
        passage:
          "Database indexes utilize balanced B-trees or hash maps to accelerate record lookups without executing sequential full table scans. While indexes transform linear search into logarithmic access, they introduce write amplification overhead during record inserts, updates, and deletes.",
      },
      {
        id: "sys-6",
        number: 6,
        title: "Read Replicas",
        sectionTitle: "Foundations of Scale",
        iconType: "network",
        passage:
          "Read replicas mirror master database states through asynchronous replication streams to serve heavy read queries concurrently. Offloading search and reporting traffic to secondary replicas keeps primary nodes responsive for authoritative transaction writes and strict ACID consistency guarantees.",
      },
      // Section 2: Distributed Reliability (7–12)
      {
        id: "sys-7",
        number: 7,
        title: "Sharding",
        sectionTitle: "Distributed Reliability",
        iconType: "network",
        passage:
          "Database sharding divides large monolithic tables into discrete horizontal partitions distributed across independent physical server nodes. Selecting an even shard key prevents hot spots, allowing transactional capacity and storage volumes to scale horizontally beyond hardware boundaries.",
      },
      {
        id: "sys-8",
        number: 8,
        title: "CAP Theorem",
        sectionTitle: "Distributed Reliability",
        iconType: "concept",
        passage:
          "The CAP theorem dictates that distributed data stores can simultaneously guarantee at most two properties among consistency, availability, and partition tolerance. Because network partitions inevitably occur across distributed clusters, architectures must trade strict linearizability for high availability.",
      },
      {
        id: "sys-9",
        number: 9,
        title: "Message Queues",
        sectionTitle: "Distributed Reliability",
        iconType: "terminal",
        passage:
          "Message queues decouple communicating services by buffering asynchronous events within durable distributed broker partitions like Kafka or RabbitMQ. Producers publish tasks without blocking, enabling downstream consumer workers to process workloads at controlled rates with backpressure protection.",
      },
      {
        id: "sys-10",
        number: 10,
        title: "Rate Limiting",
        sectionTitle: "Distributed Reliability",
        iconType: "code",
        passage:
          "Rate limiters protect service infrastructure from noisy neighbors, abusive bots, and cascading outages by enforcing traffic quotas. Using token bucket or sliding window algorithms, limiters return HTTP 429 status codes when client requests exceed specified capacity thresholds.",
      },
      {
        id: "sys-11",
        number: 11,
        title: "Microservices",
        sectionTitle: "Distributed Reliability",
        iconType: "network",
        passage:
          "Microservice architectures decompose large monolithic software codebases into independently deployable, domain-driven services communicating over lightweight RPC or HTTP protocols. Each microservice manages its own isolated datastore, promoting autonomous developer deployment cycles and targeted resource scaling.",
      },
      {
        id: "sys-12",
        number: 12,
        title: "Circuit Breakers",
        sectionTitle: "Distributed Reliability",
        iconType: "terminal",
        passage:
          "Circuit breaker patterns monitor external network dependencies for consecutive operational failures and timeouts. When failure rates breach thresholds, the breaker trips open, immediately failing subsequent requests locally to prevent cascading thread pool exhaustion across dependent distributed services.",
      },
    ],
  },
  {
    id: "art-of-data-structures-and-algorithms",
    title: "The Art of Data Structures and Algorithms",
    subtitle:
      "Memory layouts, algorithmic complexity, trees, graphs, and dynamic problem solving",
    coverType: "lattice",
    lessons: [
      // Section 1: Linear & Hashed Structures (1–6)
      {
        id: "dsa-1",
        number: 1,
        title: "Big-O Notation",
        sectionTitle: "Linear & Hashed Structures",
        iconType: "concept",
        passage:
          "Big-O notation formally describes the limiting behavior of an algorithm's execution time and memory footprint as input size approaches infinity. Analyzing worst-case upper bounds provides an invariant, hardware-independent benchmark for comparing efficiency tradeoffs across divergent programmatic solutions.",
      },
      {
        id: "dsa-2",
        number: 2,
        title: "Contiguous Arrays",
        sectionTitle: "Linear & Hashed Structures",
        iconType: "code",
        passage:
          "Arrays allocate fixed-size blocks of contiguous memory where elements are indexed sequentially by direct pointer offsets. Because memory cells sit adjacent in physical RAM, arrays deliver constant-time indexing and excellent CPU cache line locality during sequential scan operations.",
      },
      {
        id: "dsa-3",
        number: 3,
        title: "Linked Pointers",
        sectionTitle: "Linear & Hashed Structures",
        iconType: "network",
        passage:
          "Linked lists chain discrete node objects together through explicit directional pointers scattered across heap memory. While linked structures lack instant constant-time random indexing, they enable constant-time insertion and deletion without shifting contiguous elements or reallocating memory buffers.",
      },
      {
        id: "dsa-4",
        number: 4,
        title: "Stack Frames",
        sectionTitle: "Linear & Hashed Structures",
        iconType: "terminal",
        passage:
          "Stacks enforce last-in first-out access semantics through push and pop primitives operating strictly at the collection top. Stacks power runtime execution calls, parenthesis matching algorithms, and backtracking traversals by keeping state unwind sequences predictable and free from fragmentation.",
      },
      {
        id: "dsa-5",
        number: 5,
        title: "FIFO Queues",
        sectionTitle: "Linear & Hashed Structures",
        iconType: "terminal",
        passage:
          "Queues enforce first-in first-out processing orders where new elements enqueue at the rear and process sequentially from the front. Queues coordinate breadth-first search traversals, asynchronous event loops, and rate-limited buffers where equitable FIFO processing guarantees ordering fairness.",
      },
      {
        id: "dsa-6",
        number: 6,
        title: "Hash Tables",
        sectionTitle: "Linear & Hashed Structures",
        iconType: "concept",
        passage:
          "Hash tables map arbitrary key identifiers into array bucket indices through deterministic hashing mathematical functions. Efficient collision resolution techniques like open addressing or linked chaining allow hash tables to achieve average constant-time complexity for lookups, insertions, and deletions.",
      },
      // Section 2: Trees, Graphs & Optimization (7–12)
      {
        id: "dsa-7",
        number: 7,
        title: "Binary Trees",
        sectionTitle: "Trees, Graphs & Optimization",
        iconType: "tree",
        passage:
          "Binary search trees organize hierarchical keys so every left descendant remains strictly smaller than its parent node while right descendants remain larger. Balanced variants like red-black trees guarantee logarithmic time complexity for search, insertion, and deletion operations.",
      },
      {
        id: "dsa-8",
        number: 8,
        title: "Priority Heaps",
        sectionTitle: "Trees, Graphs & Optimization",
        iconType: "tree",
        passage:
          "Binary heaps maintain complete tree topologies satisfying the invariant that root nodes hold the extreme minimum or maximum element. Backed by compact flat arrays, priority heaps deliver logarithmic insertion and extraction, powering efficient priority queues and shortest-path Dijkstra algorithms.",
      },
      {
        id: "dsa-9",
        number: 9,
        title: "Prefix Tries",
        sectionTitle: "Trees, Graphs & Optimization",
        iconType: "tree",
        passage:
          "Tries are tree structures where branching edges represent individual characters along re-used prefix strings. Storing strings by shared prefixes allows tries to execute rapid autocompletion queries, spell checking, and IP routing lookups proportional strictly to word length rather than collection size.",
      },
      {
        id: "dsa-10",
        number: 10,
        title: "Graph Traversal",
        sectionTitle: "Trees, Graphs & Optimization",
        iconType: "network",
        passage:
          "Graphs model interconnected entity networks using vertices linked by directional or weighted edges. Depth-first search dives deep along branch paths using recursion, whereas breadth-first search expands outward level by level using FIFO queues to discover shortest unweighted paths.",
      },
      {
        id: "dsa-11",
        number: 11,
        title: "Two Pointers",
        sectionTitle: "Trees, Graphs & Optimization",
        iconType: "code",
        passage:
          "Two pointer techniques navigate sorted arrays simultaneously using opposing boundaries or fast and slow strides. Scanning indices toward one another eliminates quadratic brute-force loops, reducing target pair discovery, palindrome validation, and cycle detection into optimal linear time solutions.",
      },
      {
        id: "dsa-12",
        number: 12,
        title: "Dynamic Memoization",
        sectionTitle: "Trees, Graphs & Optimization",
        iconType: "concept",
        passage:
          "Dynamic programming breaks complex recursive problems down into overlapping subproblems with optimal substructure. By memoizing intermediate solutions inside lookup tables, algorithms prevent redundant computation trees, transforming exponential recursive complexity into efficient polynomial or linear time algorithms.",
      },
    ],
  },
  {
    id: "genai-neural-networks-artificial-brain",
    title:
      "GenAI: Introduction to Neural Networks and the Birth of an Artificial Brain",
    subtitle:
      "Perceptrons, backpropagation, transformers, attention mechanisms, and modern LLMs",
    coverType: "synapse",
    lessons: [
      // Section 1: The Artificial Neuron (1–6)
      {
        id: "genai-1",
        number: 1,
        title: "Biological to Silicon",
        sectionTitle: "The Artificial Neuron",
        iconType: "cpu",
        passage:
          "Artificial neural networks draw mathematical inspiration from biological brain neurons transmitting electrical impulses across synapsing dendrites. Silicon networks simulate these connections as scalar numerical inputs multiplied by directional synaptic weights and summed through non-linear threshold activation functions.",
      },
      {
        id: "genai-2",
        number: 2,
        title: "Weights & Biases",
        sectionTitle: "The Artificial Neuron",
        iconType: "concept",
        passage:
          "Synaptic weights determine the relative importance of respective input features, while learnable bias parameters shift activation thresholds horizontally. Tuning weights and biases throughout training enables neurons to fit complex decision boundaries that separate distinct classes across multidimensional feature space.",
      },
      {
        id: "genai-3",
        number: 3,
        title: "Activation Functions",
        sectionTitle: "The Artificial Neuron",
        iconType: "code",
        passage:
          "Non-linear activation functions like ReLU, GELU, and sigmoid introduce non-linearity into otherwise purely linear matrix multiplications. Without non-linear activations, deep multilayer networks would mathematically collapse into simple single-layer transformations incapable of learning intricate hierarchical representations.",
      },
      {
        id: "genai-4",
        number: 4,
        title: "Loss Landscapes",
        sectionTitle: "The Artificial Neuron",
        iconType: "concept",
        passage:
          "A loss function evaluates the discrepancy between model predictions and ground-truth training labels as a scalar error score. Visualizing error values across millions of parameters reveals an undulating high-dimensional landscape composed of ravines, plateaus, saddle points, and local minima.",
      },
      {
        id: "genai-5",
        number: 5,
        title: "Gradient Descent",
        sectionTitle: "The Artificial Neuron",
        iconType: "terminal",
        passage:
          "Gradient descent navigates loss landscapes by calculating the vector derivative of the objective function with respect to every weight parameter. Multiplying negative gradients by a learning rate step size guides parameters iteratively downhill toward lower error states and global convergence.",
      },
      {
        id: "genai-6",
        number: 6,
        title: "Backpropagation",
        sectionTitle: "The Artificial Neuron",
        iconType: "network",
        passage:
          "Backpropagation calculates partial derivatives throughout deep network layers using the calculus chain rule. Transmitting error signals backward from the final loss output to early input neurons provides exact gradients, allowing optimizers like Adam to update billions of parameters systematically.",
      },
      // Section 2: Transformers & Generative AI (7–12)
      {
        id: "genai-7",
        number: 7,
        title: "Word Embeddings",
        sectionTitle: "Transformers & Generative AI",
        iconType: "concept",
        passage:
          "Word embeddings map discrete symbolic vocabulary tokens into continuous dense vector spaces where geometric distance reflects semantic meaning. Vectors for king and queen align along gender dimensions, allowing deep networks to perform meaningful algebraic reasoning across natural language representations.",
      },
      {
        id: "genai-8",
        number: 8,
        title: "Tokenization",
        sectionTitle: "Transformers & Generative AI",
        iconType: "code",
        passage:
          "Tokenization breaks raw text strings into discrete numeric subword tokens using algorithms like Byte-Pair Encoding or WordPiece. Subword decomposition handles arbitrary out-of-vocabulary terms gracefully while maintaining compact, manageable vocabulary tables across diverse multi-lingual training corpora.",
      },
      {
        id: "genai-9",
        number: 9,
        title: "Self-Attention",
        sectionTitle: "Transformers & Generative AI",
        iconType: "network",
        passage:
          "Self-attention allows tokens within a sequence to dynamically weigh and attend to every other token concurrently. By computing query, key, and value matrix projections, attention mechanisms capture nuanced syntactic dependencies across long distances without the sequential bottlenecks of recurrent networks.",
      },
      {
        id: "genai-10",
        number: 10,
        title: "Transformer Blocks",
        sectionTitle: "Transformers & Generative AI",
        iconType: "cpu",
        passage:
          "Modern transformer blocks stack multi-head self-attention mechanisms with position-wise feed-forward neural layers linked by residual skip connections and layer normalization. This symmetrical architecture preserves gradient stability during backpropagation, enabling deep models to train effectively across hundreds of stacked layers.",
      },
      {
        id: "genai-11",
        number: 11,
        title: "Pre-training at Scale",
        sectionTitle: "Transformers & Generative AI",
        iconType: "network",
        passage:
          "Pre-training exposes massive transformer models to trillions of diverse tokens across web pages, books, and codebases using self-supervised objectives. Models absorb rich world knowledge, linguistic reasoning, and algorithmic logic without requiring expensive manual human labeling for every task.",
      },
      {
        id: "genai-12",
        number: 12,
        title: "Next-Token Prediction",
        sectionTitle: "Transformers & Generative AI",
        iconType: "terminal",
        passage:
          "Autoregressive language models generate continuous responses by iteratively predicting probability distributions over the next token given preceding context. Sampling from conditioned distributions and appending selected tokens step by step produces fluid, creative, and remarkably coherent human prose.",
      },
    ],
  },
];

export interface CourseProgressStats {
  completedCount: number;
  totalCount: number;
  percent: number;
  avgWpm: number;
}

export function loadMagicBookStorage(): MagicBookStorageData {
  if (typeof window === "undefined" || !window.localStorage) {
    return { completedLessonIds: {} };
  }
  try {
    const raw = window.localStorage.getItem(MAGIC_BOOK_STORAGE_KEY);
    if (!raw) return { completedLessonIds: {} };
    const parsed = JSON.parse(raw) as MagicBookStorageData;
    if (parsed && typeof parsed.completedLessonIds === "object" && parsed.completedLessonIds !== null) {
      return parsed;
    }
    return { completedLessonIds: {} };
  } catch {
    return { completedLessonIds: {} };
  }
}

export function saveMagicBookLesson(
  lessonId: string,
  wpm: number,
  accuracy: number,
): MagicBookStorageData {
  const current = loadMagicBookStorage();
  const existing = current.completedLessonIds[lessonId];
  const updatedRecord: LessonRecord = {
    wpm: existing ? Math.max(existing.wpm, Math.round(wpm)) : Math.round(wpm),
    accuracy: existing ? Math.max(existing.accuracy, Math.round(accuracy)) : Math.round(accuracy),
  };
  const updatedData: MagicBookStorageData = {
    completedLessonIds: {
      ...current.completedLessonIds,
      [lessonId]: updatedRecord,
    },
  };
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.setItem(
        MAGIC_BOOK_STORAGE_KEY,
        JSON.stringify(updatedData),
      );
    } catch {
      // storage quota or disabled localStorage
    }
  }
  return updatedData;
}

export function getCourseProgress(
  course: Course,
  storage: MagicBookStorageData,
): CourseProgressStats {
  const totalCount = course.lessons.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percent: 0, avgWpm: 0 };
  }

  let completedCount = 0;
  let totalWpm = 0;

  for (const lesson of course.lessons) {
    const record = storage.completedLessonIds[lesson.id];
    if (record) {
      completedCount++;
      totalWpm += record.wpm;
    }
  }

  const percent = Math.round((completedCount / totalCount) * 100);
  const avgWpm = completedCount > 0 ? Math.round(totalWpm / completedCount) : 0;

  return {
    completedCount,
    totalCount,
    percent,
    avgWpm,
  };
}

export function getNextLesson(course: Course, currentLessonId: string): Lesson | null {
  const idx = course.lessons.findIndex((l) => l.id === currentLessonId);
  if (idx >= 0 && idx < course.lessons.length - 1) {
    return course.lessons[idx + 1];
  }
  return null;
}

export function isLastLessonInCourse(course: Course, currentLessonId: string): boolean {
  const idx = course.lessons.findIndex((l) => l.id === currentLessonId);
  return idx >= 0 && idx === course.lessons.length - 1;
}

