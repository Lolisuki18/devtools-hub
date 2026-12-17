import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Docker Run to Docker Compose",
  category: "Data & DevOps",
  overview:
    "Managing container infrastructure with hand-typed 'docker run' commands carries risks: the commands are long, hard to remember, hard to share across a team and impossible to keep under version control (Git). The Verdbench 'Docker Run to Docker Compose' tool parses the CLI command and compiles it into a complete 'docker-compose.yml' with correct YAML indentation. It handles network flags (networks), volumes, environment variables, resource limits (memory, cpus), and can merge several docker run commands into one multi-service Compose file.",
  features: [
    {
      title: "100% client-side processing",
      description:
        "All tokenizing and YAML generation happens in your browser with a JavaScript parser. Passwords and other sensitive values in -e flags are never sent to a server.",
    },
    {
      title: "Automatic named-volume and network detection",
      description:
        "Tells bind mounts (such as ./data) apart from named volumes, and declares the top-level 'volumes:' and 'networks:' blocks automatically.",
    },
    {
      title: "Multi-container orchestration",
      description:
        "Paste several docker run commands one after another. The tool splits them and groups them into separate services in one docker-compose.yml.",
    },
  ],
  cheatsheet: {
    title: "Docker Run flags to Docker Compose",
    description:
      "How common CLI parameters map to directives in docker-compose.yml:",
    headers: ["Docker Run flag (CLI)", "Compose directive (YAML)", "Description & example"],
    rows: [
      [
        "--name [name]",
        "container_name: [name]",
        "Sets a fixed container name (for example container_name: my-db)",
      ],
      [
        "-p / --publish [host]:[cont]",
        "ports: [\"[host]:[cont]\"]",
        "Maps network ports between the host and the container (for example \"5432:5432\")",
      ],
      [
        "-v / --volume [src]:[dst]",
        "volumes: [\"[src]:[dst]\"]",
        "Mounts a bind-mount directory or a named volume for persistent data",
      ],
      [
        "-e / --env [KEY=VAL]",
        "environment: { KEY: VAL }",
        "Declares environment variables as an object (key-value) or a list",
      ],
      [
        "--env-file [file]",
        "env_file: [ [file] ]",
        "Loads environment variables from an external .env file",
      ],
      [
        "--network / --net [network]",
        "networks: [ [network] ]",
        "Selects an internal bridge/overlay network so containers can talk to each other",
      ],
      [
        "--restart [policy]",
        "restart: [policy]",
        "Configures automatic restarts: unless-stopped, always, on-failure",
      ],
      [
        "-m / --memory [size]",
        "deploy.resources.limits.memory",
        "Caps the maximum RAM the container may use (for example 512m, 1g)",
      ],
      [
        "--privileged",
        "privileged: true",
        "Grants extended root privileges and access to the host's hardware devices",
      ],
      [
        "--entrypoint [command]",
        "entrypoint: [command]",
        "Overrides the Docker image's default entry process",
      ],
    ],
  },
  faqs: [
    {
      question: "How are the -d (detached mode) and --rm flags handled in docker-compose.yml?",
      answer:
        "In Docker Compose, detached mode is enabled by a command-line flag at startup: 'docker compose up -d'. So -d has no matching property in the YAML file and does not need one. For --rm (remove the container when it stops), Compose manages the container lifecycle through 'docker compose down', so by default Compose keeps service state between starts.",
    },
    {
      question: "Why should ports in docker-compose.yml be wrapped in quotes?",
      answer:
        "In YAML, strings containing a colon ':' (especially ports like 22:22 or 80:80) can be misread by a parser as a base-60 (sexagesimal) number or a time format. Wrapping the port mapping in quotes (for example \"8080:80\") guarantees it is read as a string and prevents silent port-configuration bugs.",
    },
    {
      question: "How does the tool tell a named volume from a bind mount?",
      answer:
        "The algorithm checks the source path before the colon ':'. If it starts with '.', '/', '~' or a Windows drive letter (such as C:\\), it is a bind mount (a host directory). If it is a plain identifier (for example db_data:/var/lib/mysql), it is treated as a Docker-managed named volume and a top-level 'volumes:' block is added at the end of the file.",
    },
    {
      question: "Why does the generated file have no 'version: 3.8' line at the top?",
      answer:
        "According to the official Docker Compose Specification (the recommendation since 2020), the 'version' property is deprecated. Modern Docker Compose detects features from the installed Docker Engine version. If you deploy to an older system or Docker Swarm, you can choose 'v3.8' on the toolbar to add the version line.",
    },
    {
      question: "Can I paste several 'docker run' commands at once?",
      answer:
        "Yes. The tool can separate several independent docker run commands and merge them into one docker-compose.yml under separate service keys. You can set up a complete stack of Nginx, a Node.js API and PostgreSQL in a single conversion.",
    },
  ],
};
