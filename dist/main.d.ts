interface HelloProps {
    name?: string;
    message?: string;
}
declare class HelloComponent {
    private element;
    private props;
    constructor(element: HTMLElement, props?: HelloProps);
    private render;
    private generateId;
    private attachEventListeners;
    private updateGreeting;
    private addStyles;
    updateProps(newProps: Partial<HelloProps>): void;
    getProps(): HelloProps;
}
declare function createHelloComponent(selector: string, props?: HelloProps): HelloComponent | null;
export { HelloComponent, createHelloComponent, HelloProps };
//# sourceMappingURL=main.d.ts.map