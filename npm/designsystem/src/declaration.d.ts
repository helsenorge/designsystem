declare module '*.scss' {
  const styles: { [className: string]: string };
  export default styles;
}

declare module '*.css?raw' {
  const content: string;
  export default content;
}

declare module '*.svg' {
  const content: React.FunctionComponent<React.SVGAttributes<SVGElement>>;
  export default content;
}
