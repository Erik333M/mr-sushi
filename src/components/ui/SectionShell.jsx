function SectionShell({ as: Tag = 'section', className = '', children, id }) {
  return (
    <Tag id={id} className={`section-shell ${className}`.trim()}>
      {children}
    </Tag>
  );
}

export default SectionShell;