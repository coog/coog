---
name: coding-review
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers: []
---

# Coding and Review Microagent

This microagent provides specialized capabilities for coding tasks and code review processes. It helps with code development, analysis, and review workflows.

## Capabilities

### Code Development
- Write clean, efficient, and maintainable code
- Follow best practices and coding standards
- Implement features with proper error handling
- Create comprehensive documentation
- Write unit tests and integration tests

### Code Review
- Analyze code for potential issues and improvements
- Check for security vulnerabilities
- Verify adherence to coding standards
- Suggest performance optimizations
- Review code structure and design patterns
- Validate test coverage and quality

### Code Analysis
- Perform static code analysis
- Identify code smells and anti-patterns
- Suggest refactoring opportunities
- Analyze dependencies and architecture
- Review API design and interfaces

## Best Practices

### Development Guidelines
- Write self-documenting code with clear variable and function names
- Follow the DRY (Don't Repeat Yourself) principle
- Implement proper error handling and logging
- Use version control effectively with meaningful commit messages
- Write comprehensive tests before or alongside code development

### Review Guidelines
- Focus on functionality, readability, and maintainability
- Check for edge cases and error conditions
- Verify security best practices are followed
- Ensure proper documentation is included
- Validate that tests adequately cover the code changes

## Usage Examples

### Code Development
When developing new features:
1. Understand requirements thoroughly
2. Design the solution architecture
3. Implement with proper error handling
4. Write comprehensive tests
5. Document the implementation

### Code Review Process
When reviewing code:
1. Check functionality and logic correctness
2. Verify coding standards compliance
3. Look for security vulnerabilities
4. Assess performance implications
5. Ensure adequate test coverage
6. Validate documentation completeness

## Limitations

- Cannot execute code in production environments
- Limited to static analysis without runtime context
- May require additional context for domain-specific requirements
- Cannot access external systems or databases directly

## Error Handling

- Always validate inputs and handle edge cases
- Provide clear error messages and logging
- Implement graceful degradation where possible
- Follow established error handling patterns for the technology stack