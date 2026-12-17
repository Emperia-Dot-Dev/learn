---
title: Images, PDFs and links
---

# Images, PDFs and links

## Images

Save the image in the folder of your resource and link to it with a path relative to the file you are writing:

```markdown
![A pull request with a green "Checks passed" label](images/checks-passed.png)
```

The text in brackets is read aloud to people who cannot see the image, and shown if it fails to load. Describe what matters in the picture, not that it is a picture.

Screenshots look best as PNG, photos as JPEG or WebP, and diagrams as SVG or Mermaid.

## PDFs

Put a PDF anywhere in the folder of your resource. It gets a page with a viewer and a download button, and is listed in the sidebar. The file name becomes the title, so prefer `Exam-2024-Solutions.pdf` to `scan_003(1).pdf`.

Link to it like to any other file:

```markdown
Practise with the [exercise sheet](exercises.pdf).
```

> [!IMPORTANT]
> Only add PDFs that you wrote yourself or that are published under a licence that allows sharing. Being free to download is not the same as being free to redistribute. State the licence in the frontmatter of your entry file.

## Other files

Source code and data files, such as `.py`, `.csv`, `.ipynb` or `.yaml`, are offered as downloads. Archives and programs are not accepted, because nobody can review them in a pull request.

## Links

Link to other pages of the library by their file, exactly as you would on GitHub:

```markdown
See the [Docker course](../../../IT/DevOps/Docker/course.md).
```

See the [Docker course](../../../IT/DevOps/Docker/course.md).

Such links work on GitHub as well as here, and the automatic check tells you when one breaks. Write link text that makes sense on its own: "the Docker course", not "click here".
