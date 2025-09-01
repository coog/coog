// Standardowy komponent Hello w TypeScript

interface HelloProps {
    name?: string;
    message?: string;
}

class HelloComponent {
    private element: HTMLElement;
    private props: Required<HelloProps>;

    constructor(element: HTMLElement, props: HelloProps = {}) {
        this.element = element;
        this.props = {
            name: 'World',
            message: 'Hello',
            ...props
        };
        this.render();
    }

    private render(): void {
        this.element.innerHTML = `
            <div class="hello-component">
                <h1>${this.props.message}, ${this.props.name}!</h1>
                <p>To jest standardowy komponent Hello w TypeScript.</p>
                <button id="update-btn-${this.generateId()}">
                    Zmień powitanie
                </button>
            </div>
        `;
        
        this.addStyles();
        this.attachEventListeners();
    }

    private generateId(): string {
        return Math.random().toString(36).substr(2, 9);
    }

    private attachEventListeners(): void {
        const button = this.element.querySelector('button') as HTMLButtonElement;
        if (button) {
            button.addEventListener('click', () => this.updateGreeting());
        }
    }

    private updateGreeting(): void {
        const names: string[] = ['World', 'TypeScript', 'Developer', 'Coder', 'Friend'];
        const messages: string[] = ['Hello', 'Cześć', 'Witaj', 'Hola', 'Bonjour'];
        
        this.props.name = names[Math.floor(Math.random() * names.length)];
        this.props.message = messages[Math.floor(Math.random() * messages.length)];
        
        this.render();
    }

    private addStyles(): void {
        if (!document.getElementById('hello-component-styles')) {
            const style = document.createElement('style');
            style.id = 'hello-component-styles';
            style.textContent = `
                .hello-component {
                    padding: 20px;
                    border: 2px solid #007bff;
                    border-radius: 8px;
                    background-color: #f8f9fa;
                    text-align: center;
                    font-family: Arial, sans-serif;
                    max-width: 400px;
                    margin: 20px auto;
                }
                
                .hello-component h1 {
                    color: #007bff;
                    margin-bottom: 10px;
                }
                
                .hello-component p {
                    color: #6c757d;
                    margin-bottom: 15px;
                }
                
                .hello-component button {
                    background-color: #007bff;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                    transition: background-color 0.3s ease;
                }
                
                .hello-component button:hover {
                    background-color: #0056b3;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Publiczne metody
    public updateProps(newProps: Partial<HelloProps>): void {
        this.props = { ...this.props, ...newProps };
        this.render();
    }

    public getProps(): HelloProps {
        return { ...this.props };
    }
}

// Funkcja pomocnicza do tworzenia komponentu
function createHelloComponent(selector: string, props?: HelloProps): HelloComponent | null {
    const element = document.querySelector(selector) as HTMLElement;
    if (element) {
        return new HelloComponent(element, props);
    } else {
        console.error(`Element o selektorze "${selector}" nie został znaleziony`);
        return null;
    }
}

// Automatyczne inicjalizowanie po załadowaniu DOM
document.addEventListener('DOMContentLoaded', (): void => {
    // Szukaj elementów z atrybutem data-hello-component
    const elements = document.querySelectorAll('[data-hello-component]') as NodeListOf<HTMLElement>;
    elements.forEach((element: HTMLElement) => {
        const props: HelloProps = {};
        if (element.dataset.name) props.name = element.dataset.name;
        if (element.dataset.message) props.message = element.dataset.message;
        
        new HelloComponent(element, props);
    });
});

// Eksport dla użycia w innych modułach
export { HelloComponent, createHelloComponent, HelloProps };

console.log('Hello Component (TypeScript) załadowany!');